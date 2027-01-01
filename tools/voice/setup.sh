#!/usr/bin/env bash
# เตรียมตัวสร้างเสียงและตัวฟังบนเครื่องของ GitHub (voice.yml รอบ 376 แยกไฟล์รอบ 379)
set -euo pipefail
pip install -q --index-url https://download.pytorch.org/whl/cpu torch==2.11.0 torchaudio==2.11.1
pip install -q voxcpm==2.0.3 sherpa-onnx soundfile==0.14.0 pyloudnorm==0.2.0 scipy praat-parselmouth==0.4.7 onnxruntime safetensors lameenc==1.9.0
mkdir -p "$VOICE_DIR/m/vox" "$VOICE_DIR/m/th/ty" "$VOICE_DIR/m/ear"
get() { curl -fsSL --retry 8 --retry-delay 15 --retry-all-errors -o "$1" "$2"; }
cd "$VOICE_DIR/m/vox"; for f in config.json tokenizer.json tokenizer_config.json special_tokens_map.json audiovae.pth model.safetensors; do get $f https://huggingface.co/openbmb/VoxCPM2/resolve/main/$f; done
cd "$VOICE_DIR/m/th"; get z.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-thai-2024-06-20.tar.bz2
mkdir x; tar -xjf z.tar.bz2 -C x --strip-components=1 --wildcards '*int8.onnx' '*tokens.txt' '*decoder*.onnx'; mv x/* .; rm -rf x z.tar.bz2
cd ty; for f in encoder.int8.onnx decoder.int8.onnx joiner.int8.onnx tokens.txt; do get $f https://huggingface.co/edtzforai/typhoon-asr-int8-onnx/resolve/main/$f; done
cd "$VOICE_DIR/m/ear"; get dnsmos.onnx https://raw.githubusercontent.com/microsoft/DNS-Challenge/master/DNSMOS/DNSMOS/sig_bak_ovr.onnx; get spk.onnx https://huggingface.co/Wespeaker/wespeaker-voxceleb-resnet34-LM/resolve/main/voxceleb_resnet34_LM.onnx
ls -la "$VOICE_DIR/m/vox"; nproc; free -g | sed -n 2p; grep -m1 'model name' /proc/cpuinfo
