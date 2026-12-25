# ดึงหลายไฟล์จาก GitHub ในคำขอเดียว (ดึงทีละไฟล์ช้าเกินไป) แล้ววางลงโฟลเดอร์
import subprocess, os
def get(repo, rels):
    rels = [r for r in dict.fromkeys(rels) if not os.path.exists(os.path.join(repo, r))]
    if not rels: return 0
    t = subprocess.run(['git', '-C', repo, 'ls-tree', '-r', '-z', 'HEAD'], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
    M = {}
    for x in t.split('\0'):
        if '\t' in x: a, p = x.split('\t', 1); M[p] = a.split()[2]
    miss = [r for r in rels if r not in M]
    if miss: print('ไม่มีในคลัง', len(miss), miss[:3])
    rels = [r for r in rels if r in M]; sh = list(dict.fromkeys(M[r] for r in rels))
    for i in range(0, len(sh), 400):
        subprocess.run(['git', '-C', repo, '-c', 'fetch.negotiationAlgorithm=noop', '-c', 'gc.auto=0', 'fetch', '-q', 'origin', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'], input='\n'.join(sh[i:i+400]).encode(), check=True, stderr=subprocess.DEVNULL, timeout=500)
    subprocess.run(['git', '-C', repo, 'checkout', '-q', 'HEAD', '--pathspec-from-file=-', '--pathspec-file-nul'], input='\0'.join(rels).encode(), check=True, stderr=subprocess.DEVNULL, timeout=300)
    return len(rels)
