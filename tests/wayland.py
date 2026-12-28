"""Run the built WebKit client on a private headless Wayland compositor."""

import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import time
from contextlib import contextmanager

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


@contextmanager
def child(*args):
    process = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        yield process
    finally:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def exercise():
    import summit

    rendered = threading.Event()

    class Probe(summit.Handler):
        def send(self, data, *args, **kwargs):
            if self.route() == "app.js":
                data += """
if (document.querySelector('main h1')?.textContent === 'Study overview'
    && document.querySelector('.hero h2')?.textContent.trim()
    && document.querySelectorAll('nav button').length >= 10)
    await fetch('probe');
"""
            return super().send(data, *args, **kwargs)

        def do_GET(self):
            if self.route() == "probe":
                self.send({})
                rendered.set()
            else:
                super().do_GET()

    with summit.server() as server:
        server.RequestHandlerClass = Probe
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with child(ROOT / "apps/desktop/target/release/summit-window", server.url) as window:
                for _ in range(150):
                    if window.poll() is not None:
                        raise RuntimeError("Native client exited before display")
                    if rendered.wait(0.2):
                        print("Wayland dashboard, lesson title and navigation rendered")
                        return
                raise RuntimeError("WebKit did not render the dashboard")
        finally:
            server.shutdown()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as home:
        os.environ.pop("DISPLAY", None)
        os.environ.update(
            XDG_RUNTIME_DIR=home, XDG_CONFIG_HOME=home + "/config", XDG_CACHE_HOME=home + "/cache",
            XDG_DATA_HOME=home + "/data", SUMMIT_HOME=home + "/student", SUMMIT_SYNC="",
            GDK_BACKEND="wayland", WAYLAND_DISPLAY="wayland-summit", LIBGL_ALWAYS_SOFTWARE="1",
            WEBKIT_DISABLE_DMABUF_RENDERER="1",
        )
        with child("weston", "--backend=headless-backend.so", "--socket=wayland-summit",
                   "--width=2259", "--height=1271", "--idle-time=0") as compositor:
            for _ in range(100):
                if compositor.poll() is not None:
                    raise RuntimeError("Cannot start Weston")
                if (Path(home) / "wayland-summit").is_socket():
                    break
                time.sleep(0.1)
            else:
                raise RuntimeError("Wayland socket unavailable")
            exercise()
