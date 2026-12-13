#!/usr/bin/env bash
# モカの声(VOICEVOX)を使えるようにする。video/.voicevox/ に入ります(1回だけでOK)。
# 声を変えるときは VVM(声のデータのファイル番号)を voice.py の SPEAKER に合わせて変えてください。
set -euo pipefail
CORE=0.17.1
ORT=1.23.2
DIC=1.11
VVM="0"           # 0.vvm = 四国めたん・ずんだもん・春日部つむぎ・雨晴はう
cd "$(dirname "$0")"
D=.voicevox
mkdir -p "$D/vvms"
B=https://github.com/VOICEVOX
pip install -q "$B/voicevox_core/releases/download/$CORE/voicevox_core-$CORE-cp310-abi3-manylinux_2_34_x86_64.whl"
if [ ! -d "$D/onnxruntime" ]; then
  curl -sfL "$B/onnxruntime-builder/releases/download/voicevox_onnxruntime-$ORT/voicevox_onnxruntime-linux-x64-$ORT.tgz" | tar xz -C "$D"
  mv "$D/voicevox_onnxruntime-linux-x64-$ORT" "$D/onnxruntime"
fi
if ! ls -d "$D"/open_jtalk_dic_utf_8-* >/dev/null 2>&1; then
  curl -sfL "https://github.com/r9y9/open_jtalk/releases/download/v1.11.1/open_jtalk_dic_utf_8-$DIC.tar.gz" | tar xz -C "$D"
fi
for n in $VVM; do
  [ -f "$D/vvms/$n.vvm" ] || curl -sfL -o "$D/vvms/$n.vvm" "$B/voicevox_vvm/releases/download/$CORE/$n.vvm"
done
echo "VOICEVOX の準備ができました"
