#!/bin/bash
# 一键卸载脚本：删除 .app 和数据
APP_PATH="/Applications/每日任务.app"
DATA_PATH="$HOME/Library/Application Support/daily-task-tracker"

if [ -d "$APP_PATH" ]; then
  echo "正在删除应用: $APP_PATH"
  rm -rf "$APP_PATH"
else
  echo "应用未安装: $APP_PATH"
fi

read -p "是否同时删除所有任务数据？(y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  if [ -d "$DATA_PATH" ]; then
    rm -rf "$DATA_PATH"
    echo "已删除数据: $DATA_PATH"
  else
    echo "数据目录不存在: $DATA_PATH"
  fi
else
  echo "数据已保留: $DATA_PATH"
fi

echo "卸载完成！"
