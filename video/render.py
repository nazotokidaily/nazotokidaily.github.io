"""ページ(HTML)の render(t) を1コマずつ撮影して MP4 にする共通処理。CPUのコア数に合わせて並列で書き出す。"""
import os, subprocess, tempfile
from multiprocessing import get_context
from pathlib import Path
from playwright.sync_api import sync_playwright

FPS = 30
HERE = Path(__file__).resolve().parent


def ffmpeg_video(out, extra_in=()):
    return subprocess.Popen([
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", str(FPS), "-i", "-", *extra_in,
        "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p", "-color_range", "tv",   # JPEGフレーム(yuvj)のままだとInstagramが受け付けない
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", str(FPS),
        *(["-c:a", "aac", "-b:a", "192k", "-shortest"] if extra_in else []),
        "-movflags", "+faststart", str(out),
    ], stdin=subprocess.PIPE)


def _chunk(args):
    html, vw, vh, setup_js, f0, f1, out, label = args
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=2)
        page.goto((HERE / html).as_uri())
        page.evaluate(setup_js)
        ff = ffmpeg_video(out)
        for f in range(f0, f1):
            page.evaluate(f"render({f / FPS})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=90))
            if (f - f0) % (FPS * 60) == 0 and f > f0:
                print(f"  [{label}] {(f - f0) * 100 // (f1 - f0)}%", flush=True)
        ff.stdin.close(); ff.wait()
        b.close()
    return out


def workers():
    return max(1, min(int(os.environ.get("NAZO_WORKERS", os.cpu_count() or 1)), 8))


def render_long(html, vw, vh, setup_js, total, wav, mp4):
    """長い動画:フレームを分けて並列に撮影し、最後につなげて音を合わせる"""
    n = workers()
    frames = int(total * FPS)
    tmp = Path(tempfile.mkdtemp(prefix="nazo_"))
    cuts = [round(frames * k / n) for k in range(n + 1)]
    jobs = [(html, vw, vh, setup_js, cuts[k], cuts[k + 1], tmp / f"part{k}.mp4", f"{k + 1}/{n}") for k in range(n)]
    with get_context("spawn").Pool(n) as pool:
        parts = pool.map(_chunk, jobs)
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(wav),
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(mp4)], check=True)
    for p in parts:
        Path(p).unlink()
    lst.unlink(); tmp.rmdir()


def _short(args):
    html, vw, vh, setup_js, total, wav, mp4 = args
    frames = int(total * FPS)
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=2)
        page.goto((HERE / html).as_uri())
        page.evaluate(setup_js)
        ff = ffmpeg_video(mp4, ["-i", str(wav)])
        for f in range(frames):
            page.evaluate(f"render({f / FPS})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=90))
        ff.stdin.close(); ff.wait()
        b.close()
    Path(wav).unlink()
    print(f"書き出し完了: {Path(mp4).name}", flush=True)
    return mp4


def render_many(jobs):
    """短い動画を何本も:1本ずつ並列に"""
    with get_context("spawn").Pool(min(workers(), len(jobs))) as pool:
        return pool.map(_short, jobs)
