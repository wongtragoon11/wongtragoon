#!/usr/bin/env python3
# วัดค่าทุกไฟล์ในชุดเสียง: md5 ffprobe ความยาว ความดัง ช่วงเงียบ ลายเสียง
# ใช้: python3 -I measure.py <โฟลเดอร์เสียง> <โฟลเดอร์ผล>
import sys, os, json, hashlib, subprocess
import numpy as np
from multiprocessing import Pool

SRC, OUT = sys.argv[1], sys.argv[2]
SR = 22050
NB, NT = 24, 16


def mel_fb(nfft, sr, nb):
    def hz2mel(f): return 2595 * np.log10(1 + f / 700.0)
    def mel2hz(m): return 700 * (10 ** (m / 2595.0) - 1)
    pts = mel2hz(np.linspace(hz2mel(60), hz2mel(sr / 2), nb + 2))
    bins = np.floor((nfft + 1) * pts / sr).astype(int)
    fb = np.zeros((nb, nfft // 2 + 1), dtype=np.float32)
    for i in range(nb):
        a, b, c = bins[i], bins[i + 1], bins[i + 2]
        if b == a: b = a + 1
        if c <= b: c = b + 1
        fb[i, a:b] = (np.arange(a, b) - a) / (b - a)
        fb[i, b:c] = (c - np.arange(b, c)) / (c - b)
    return fb

FB = mel_fb(1024, SR, NB)
WIN = np.hanning(1024).astype(np.float32)


def one(name):
    p = os.path.join(SRC, name)
    r = {"f": name, "size": os.path.getsize(p)}
    h = hashlib.md5()
    with open(p, "rb") as fh:
        for b in iter(lambda: fh.read(1 << 20), b""):
            h.update(b)
    r["md5"] = h.hexdigest()
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    r["ext"] = ext
    if ext not in ("ogg", "wav", "mp3"):
        return r, None
    try:
        pr = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", p],
                            capture_output=True, timeout=60)
        j = json.loads(pr.stdout.decode("utf-8", "replace") or "{}")
        st = [s for s in j.get("streams", []) if s.get("codec_type") == "audio"]
        if st:
            s = st[0]
            r["codec"] = s.get("codec_name"); r["ch"] = s.get("channels"); r["sr"] = int(s.get("sample_rate", 0) or 0)
            tags = dict(s.get("tags", {}) or {}); tags.update(j.get("format", {}).get("tags", {}) or {})
            if tags: r["tags"] = {k: str(v)[:200] for k, v in tags.items()}
            r["br"] = int(j.get("format", {}).get("bit_rate", 0) or 0)
        else:
            r["err"] = "no audio stream"; return r, None
        d = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                           capture_output=True, timeout=300)
        x = np.frombuffer(d.stdout, dtype=np.float32)
        if d.stderr.strip(): r["dec_warn"] = d.stderr.decode("utf-8", "replace")[:200]
        if x.size == 0:
            r["err"] = "decode empty"; return r, None
        r["dur"] = round(x.size / SR, 4)
        ax = np.abs(x)
        pk = float(ax.max()); r["peak"] = round(pk, 4)
        rms = float(np.sqrt(np.mean(x.astype(np.float64) ** 2))); r["rms_db"] = round(20 * np.log10(rms + 1e-9), 1)
        if pk < 1e-4:
            r["silent"] = True; return r, None
        thr = pk * 0.02
        idx = np.nonzero(ax > thr)[0]
        r["lead"] = round(idx[0] / SR, 3); r["trail"] = round((x.size - 1 - idx[-1]) / SR, 3)
        # ระดับต้นกับท้าย (ดูว่าเป็นเสียงวนต่อเนื่องหรือเสียงครั้งเดียว)
        n = x.size; k = max(1, int(min(0.1 * SR, n // 4)))
        r["head_db"] = round(20 * np.log10(np.sqrt(np.mean(x[:k] ** 2)) + 1e-9), 1)
        r["tail_db"] = round(20 * np.log10(np.sqrt(np.mean(x[-k:] ** 2)) + 1e-9), 1)
        # ลายเสียง
        if n < 1024: x2 = np.pad(x, (0, 1024 - n))
        else: x2 = x
        hop = 256
        nfr = 1 + (x2.size - 1024) // hop
        if nfr > 20000:  # ไฟล์ยาว ใช้ก้าวใหญ่ขึ้น
            hop = (x2.size - 1024) // 20000 + 1; nfr = 1 + (x2.size - 1024) // hop
        st_ = np.lib.stride_tricks.as_strided(x2, shape=(nfr, 1024), strides=(x2.strides[0] * hop, x2.strides[0]))
        S = np.zeros((nfr, NB), dtype=np.float32)
        for a in range(0, nfr, 2000):
            sp = np.abs(np.fft.rfft(st_[a:a + 2000] * WIN, axis=1)) ** 2
            S[a:a + 2000] = sp @ FB.T
        tot = S.sum(axis=1)
        frq = np.fft.rfftfreq(1024, 1 / SR)
        # จุดศูนย์ถ่วงความถี่ (ถ่วงด้วยพลังงาน)
        band_c = (FB @ frq) / (FB.sum(axis=1) + 1e-9)
        r["cent"] = int((S.sum(axis=0) @ band_c) / (S.sum() + 1e-12))
        # จำนวนจังหวะกระแทก (ยอดซองเสียง)
        env = np.sqrt(tot + 1e-12); env = env / (env.max() + 1e-12)
        fr_s = SR / hop
        sm = np.convolve(env, np.ones(3) / 3, mode="same")
        peaks = 0; last = -1e9
        for i in range(1, len(sm) - 1):
            if sm[i] > 0.35 and sm[i] >= sm[i - 1] and sm[i] > sm[i + 1] and (i - last) / fr_s > 0.08:
                # ต้องมีหุบก่อนหน้า
                lo = sm[max(0, i - int(0.08 * fr_s) - 1):i].min() if i > 0 else 0
                if sm[i] - lo > 0.2 or last < 0:
                    peaks += 1; last = i
        r["hits"] = peaks
        r["active"] = round(float((env > 0.1).mean()), 3)
        L = np.log(S + 1e-10)
        edges = np.linspace(0, nfr, NT + 1).astype(int)
        fp = np.zeros((NT, NB), dtype=np.float32)
        for t in range(NT):
            a, b = edges[t], max(edges[t] + 1, edges[t + 1])
            fp[t] = L[a:b].mean(axis=0)
        fp = fp - fp.mean()
        nr = np.linalg.norm(fp)
        fp = (fp / nr) if nr > 0 else fp
        return r, fp.ravel()
    except Exception as e:
        r["err"] = repr(e)[:200]
        return r, None


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    names = sorted(os.listdir(SRC))
    rows, fps, fpn = [], [], []
    fh = open(os.path.join(OUT, "measure.jsonl"), "w", encoding="utf-8")
    with Pool(2) as pool:
        for i, (r, fp) in enumerate(pool.imap(one, names, chunksize=16)):
            rows.append(r)
            fh.write(json.dumps(r, ensure_ascii=False, default=float) + "\n"); fh.flush()
            if fp is not None:
                fps.append(fp); fpn.append(r["f"])
            if i % 1000 == 0:
                print(i, flush=True)
    fh.close()
    np.save(os.path.join(OUT, "fp.npy"), np.array(fps, dtype=np.float32))
    with open(os.path.join(OUT, "fp_names.json"), "w", encoding="utf-8") as fh:
        json.dump(fpn, fh, ensure_ascii=False)
    print("rows", len(rows), "fp", len(fps))
