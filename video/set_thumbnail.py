"""投稿済みの動画に、サムネイルを設定する。
使い方: .venv/Scripts/python set_thumbnail.py 動画ID 画像.jpg"""
import sys
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from upload_youtube import login

yt = build("youtube", "v3", credentials=login())
yt.thumbnails().set(videoId=sys.argv[1], media_body=MediaFileUpload(sys.argv[2], mimetype="image/jpeg")).execute()
print("設定しました:", sys.argv[1])
