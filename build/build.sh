#!/bin/bash
# Sandbox MOD 构建脚本（在 /root/work 下执行）
# 依赖：apktool.jar、aapt2t 包装器、android-sdk build-tools 的 zipalign、apksigner
set -e
cd /root/work
V=${1:-1.1.0}
java -jar /root/apktool.jar b dec -o out/unsigned.apk --aapt /usr/local/bin/aapt2t
/usr/lib/android-sdk/build-tools/29.0.3/zipalign -p -f 4 out/unsigned.apk out/aligned.apk
rm -f "out/Sandbox_${V}-mod.apk"
apksigner sign --ks keys/nebula-mod.jks --ks-key-alias nebula \
  --ks-pass pass:nebulamod --key-pass pass:nebulamod \
  --v1-signing-enabled false --v2-signing-enabled true --v3-signing-enabled true \
  --out "out/Sandbox_${V}-mod.apk" out/aligned.apk
apksigner verify "out/Sandbox_${V}-mod.apk"
sha256sum "out/Sandbox_${V}-mod.apk"
