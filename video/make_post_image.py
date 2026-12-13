"""X・Threads に投稿する「問題の画像」(1080×1350、答えなし)を作る。
使い方: python make_post_image.py 21 22     (1から数えた番号。make_videos.py と同じ)
出力: out/post_21.jpg など"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"


def make(numbers):
    OUT.mkdir(exist_ok=True)
    paths = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome") if sys.platform == "win32" else p.chromium.launch()
        page = b.new_page(viewport={"width": 540, "height": 675}, device_scale_factor=2)
        page.goto((HERE / "post_image.html").as_uri())
        page.wait_for_timeout(500)
        for n in numbers:
            info = page.evaluate(f"setPuzzle({int(n) - 1})")
            page.wait_for_timeout(150)
            path = OUT / f"post_{int(n):02d}.jpg"
            page.screenshot(path=str(path), type="jpeg", quality=90)
            if not info["fits"]:
                print(f"注意: {n}番目は問題文が長く、画像に入りきっていない可能性があります")
            paths.append(path)
        b.close()
    return paths


if __name__ == "__main__":
    for p in make(sys.argv[1:]):
        print(p)
