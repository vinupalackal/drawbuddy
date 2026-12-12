"""Local benchmark asset server with opt-in private LAN TLS."""
import argparse
import hashlib
import ipaddress
import ssl
import json
from http.server import BaseHTTPRequestHandler, SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CANDIDATES = {"a": ROOT / "react-canvas/dist", "b": ROOT / "flutter-web/build/web"}
SHARED = {"project.js", "session.js", "calibration.js"}
VERSION = "2026-12-07-v5-safari-offset"


def renderer_asset_fault(profile, name, mode):
    return mode == "b-canvaskit-wasm" and profile == "b" and name in (
        "canvaskit/canvaskit.wasm","canvaskit/chromium/canvaskit.wasm")


def assets(folder):
    return {p.relative_to(folder).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in sorted(folder.rglob("*")) if p.is_file()}


def release_inventory(version):
    roots = {name: assets(folder) for name, folder in CANDIDATES.items()}
    shared = {name: hashlib.sha256((ROOT / "shared" / name).read_bytes()).hexdigest()
              for name in sorted(SHARED | {"worker.js"})}
    return {"protocol": "drawbuddy-runtime-v1", "release": version, "builds": roots, "shared": shared}



class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        if not getattr(self.server,"private_lan",False):
            super().log_message(*args)

    def do_HEAD(self):
        self.send_error(405)

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/benchmark-identity.json":
            data = json.dumps(self.server.identity).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        parts = url.path.strip("/").split("/", 1)
        if parts[0] not in CANDIDATES:
            self.send_error(404)
            return
        profile = parts[0]
        name = parts[1] if len(parts) > 1 and parts[1] else "index.html"
        if renderer_asset_fault(profile,name,getattr(self.server,"renderer_fault",None)):
            self.send_error(503,"Injected CanvasKit asset unavailable")
            return
        folder = CANDIDATES[profile]
        version = f"{profile}-{self.server.release_version}"
        if name == "bench-worker.js":
            assets = sorted(p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file())
            assets += sorted(SHARED)
            worker = (ROOT / "shared/worker.js").read_text()
            data = worker.replace("__DB_RELEASE__", json.dumps({"version": version, "assets": assets})).encode()
        else:
            path = folder / name if name not in SHARED else ROOT / "shared" / name
            expected_root = ROOT/"shared" if name in SHARED else folder
            approved = name in SHARED or name in self.server.identity["builds"][profile]
            if not approved or not path.resolve().is_relative_to(expected_root.resolve()) or not path.is_file():
                self.send_error(404)
                return
            data = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(name))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-DrawBuddy-Release", version + ("-bad" if name == self.server.mismatch else ""))
        self.end_headers()
        self.wfile.write(data)


class InventoryHandler(BaseHTTPRequestHandler):
    """LAN fixture page only. No uploads, app assets or request logs."""

    def log_message(self, *_):
        pass

    def do_GET(self):
        if self.path != "/device-inventory":
            self.send_error(404)
            return
        page = (ROOT / "harness/device-inventory.html").read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
                         "base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
        self.wfile.write(page)


def inventory_address(value):
    address = ipaddress.IPv4Address(value)
    if not any(address in ipaddress.IPv4Network(network) for network in
               ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")):
        raise ValueError("Use a specific RFC 1918 LAN address, without port forwarding")
    return str(address)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--release-version", default=VERSION)
    parser.add_argument("--mismatch", help="Fixture path to serve with an incompatible release header")
    binding = parser.add_mutually_exclusive_group()
    binding.add_argument("--benchmark-lan-host", type=inventory_address,
                        help="Serve benchmark assets only via HTTPS on a specific private IPv4 address")
    binding.add_argument("--device-inventory-host", type=inventory_address,
                        help="Serve only the device inventory page on this private IPv4 address")
    parser.add_argument("--renderer-fault", choices=("b-canvaskit-wasm",),
                        help="Loopback-only prerequisite fault on the two supported B1 Wasm assets")
    parser.add_argument("--tls-cert", type=Path)
    parser.add_argument("--tls-key", type=Path)
    args = parser.parse_args()
    if args.device_inventory_host:
        if not args.tls_cert or not args.tls_key or args.mismatch or args.renderer_fault or args.release_version != VERSION:
            parser.error("LAN inventory requires its own TLS certificate and key and no benchmark mode options")
        tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        tls.load_cert_chain(args.tls_cert, args.tls_key)
        with ThreadingHTTPServer((args.device_inventory_host, args.port), InventoryHandler) as server:
            server.socket = tls.wrap_socket(server.socket, server_side=True)
            print(f"Device inventory only: https://{args.device_inventory_host}:{args.port}/device-inventory", flush=True)
            server.serve_forever()
        parser.exit()
    if args.benchmark_lan_host:
        if not args.tls_cert or not args.tls_key or args.renderer_fault or args.mismatch or args.release_version!=VERSION:
            parser.error("LAN benchmark requires TLS and the verified release without fault injection")
    elif args.tls_cert or args.tls_key:
        parser.error("TLS options require a private LAN mode")
    identity = release_inventory(args.release_version)
    if args.benchmark_lan_host:
        expected = json.loads((ROOT/"results/runtime-release-identity-v5.json").read_text())
        if identity != expected:
            parser.error("LAN benchmark release or shared assets differ from verified inventory")
        tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        tls.load_cert_chain(args.tls_cert,args.tls_key)
    with ThreadingHTTPServer((args.benchmark_lan_host or "127.0.0.1", args.port), Handler) as server:
        server.identity = {**identity,"mismatch":args.mismatch}
        server.release_version = args.release_version
        server.mismatch = args.mismatch
        server.renderer_fault = args.renderer_fault
        server.private_lan = bool(args.benchmark_lan_host)
        if args.renderer_fault:
            server.identity["rendererFault"]=args.renderer_fault
        if args.benchmark_lan_host:
            server.socket=tls.wrap_socket(server.socket,server_side=True)
            print(f"Private benchmark: https://{args.benchmark_lan_host}:{args.port}/a/ and /b/",flush=True)
        server.serve_forever()
