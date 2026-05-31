#!/bin/bash
# 一键安装脚本：挂载 dmg，复制 .app 到 /Applications
set -e

DMG=$(ls dist/每日任务-*.dmg 2>/dev/null | head -1)
if [ -z "$DMG" ]; then
  echo "错误: 未找到 dmg 文件，请先运行 npm run dist"
  exit 1
fi

echo "正在挂载 $DMG ..."
VOLUME=$(hdiutil attach "$DMG" -nobrowse | grep "/Volumes/" | awk '{print $NF}')

APP=$(ls "$VOLUME"/*.app 2>/dev/null | head -1)
if [ -z "$APP" ]; then
  echo "错误: dmg 中未找到 .app"
  hdiutil detach "$VOLUME"
  exit 1
fi

echo "正在安装到 /Applications ..."
rm -rf "/Applications/$(basename "$APP")"
cp -R "$APP" /Applications/

echo "正在卸载镜像 ..."
hdiutil detach "$VOLUME"

echo "安装完成！每日任务 已安装到 /Applications"
