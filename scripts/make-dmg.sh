#!/bin/bash
# 手动创建 DMG（electron-builder 的 dmg-builder 从镜像源下载可能失败）
set -e

APP="dist/mac-arm64/每日任务.app"
DMG="dist/每日任务-1.0.0-arm64.dmg"

if [ ! -d "$APP" ]; then
  echo "错误: 未找到 .app，请先运行 npm run dist"
  exit 1
fi

rm -rf dist/dmg-tmp
mkdir -p dist/dmg-tmp
cp -R "$APP" dist/dmg-tmp/
ln -sf /Applications dist/dmg-tmp/Applications

hdiutil create -volname "每日任务" -srcfolder dist/dmg-tmp -ov -format UDZO "$DMG"
rm -rf dist/dmg-tmp

echo "DMG 创建完成: $DMG"
ls -lh "$DMG"
