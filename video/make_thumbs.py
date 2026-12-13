"""YouTube用のサムネイル(問題の図と問題文が入った画面)を作る。
使い方: python make_thumbs.py 21 22     (1から数えた番号。make_videos.py と同じ)
出力: out/thumb_21.jpg など(1080x1920。YouTubeの上限2MB以内のJPEG)"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"


def main():
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome") if sys.platform == "win32" else p.chromium.launch()
        page = b.new_page(viewport={"width": 540, "height": 960}, device_scale_factor=2)
        page.goto((HERE / "video.html").as_uri())
        page.wait_for_timeout(800)
        for a in sys.argv[1:]:
            i = int(a) - 1
            page.evaluate(f"setPuzzle({i})")
            tl = page.evaluate("timeline()")
            page.evaluate(f"render({tl['cd0'] + 1.0})")   # 問題が全部出て、ヒントがまだ出ていない場面
            page.wait_for_timeout(200)
            path = OUT / f"thumb_{i + 1:02d}.jpg"
            page.screenshot(path=str(path), type="jpeg", quality=88)
            print(path, path.stat().st_size // 1024, "KB")
        b.close()


if __name__ == "__main__":
    main()
