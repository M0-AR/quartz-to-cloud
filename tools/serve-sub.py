"""Serve the site under /quartz-to-cloud/, the same sub-path as GitHub Pages. Usage: python3 tools/serve-sub.py [port]"""
import functools, http.server, os, sys

PREFIX = "/quartz-to-cloud"


class Sub(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path == PREFIX:
            path = PREFIX + "/"
        if not path.startswith(PREFIX + "/"):
            return os.path.join(self.directory, "__not_found__")
        return super().translate_path(path[len(PREFIX):])

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8130
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    print(f"http://127.0.0.1:{port}{PREFIX}/", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Sub, directory=root)).serve_forever()
