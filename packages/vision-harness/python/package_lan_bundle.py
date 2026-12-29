#!/usr/bin/env python3
"""Builds the self-contained Windows ZIP for the optional Tier-2 LAN server.

Output: ``dist-lan/app-sinhton-lan-server-windows.zip`` (gitignored), containing only what a
Python-only PC needs: ``start-lan-server.bat``, the daemon + launcher, the approved catalog
snapshot and the Vietnamese guide. Usage (repo root):

    python3 packages/vision-harness/python/package_lan_bundle.py
"""

from __future__ import annotations

import hashlib
import sys
import zipfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
TOP_DIR = "app-sinhton-lan-server"
OUT_ZIP = REPO_ROOT / "dist-lan" / "app-sinhton-lan-server-windows.zip"

FILES: list[tuple[str, str]] = [
    ("start-lan-server.bat", "start-lan-server.bat"),
    ("mo-tuong-lua.bat", "mo-tuong-lua.bat"),
    ("packages/vision-harness/windows/allow-firewall.ps1", "packages/vision-harness/windows/allow-firewall.ps1"),
    ("packages/vision-harness/python/start_lan_server.py", "packages/vision-harness/python/start_lan_server.py"),
    ("packages/vision-harness/python/bioclip_daemon.py", "packages/vision-harness/python/bioclip_daemon.py"),
    ("packages/vision-harness/python/requirements-lan.txt", "packages/vision-harness/python/requirements-lan.txt"),
    ("packages/vision-harness/data/lan-catalog-snapshot.json", "packages/vision-harness/data/lan-catalog-snapshot.json"),
    ("packages/vision-harness/data/gbif-taxonomy-cache.json", "packages/vision-harness/data/gbif-taxonomy-cache.json"),
    ("packages/vision-harness/data/prototype-manifest.json", "packages/vision-harness/data/prototype-manifest.json"),
    ("docs/LAN-SERVER-WINDOWS.md", "HUONG-DAN.txt"),
]


def to_crlf(data: bytes) -> bytes:
    return data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")


def main() -> None:
    OUT_ZIP.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT_ZIP, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for src_rel, dst_rel in FILES:
            src = REPO_ROOT / src_rel
            if not src.exists():
                sys.exit(f"missing {src_rel}")
            data = src.read_bytes()
            if dst_rel.endswith((".bat", ".txt", ".ps1")):
                data = to_crlf(data)  # Notepad / cmd friendly
            zf.writestr(f"{TOP_DIR}/{dst_rel}", data)
    digest = hashlib.sha256(OUT_ZIP.read_bytes()).hexdigest()
    print(f"[lan-bundle] {OUT_ZIP.relative_to(REPO_ROOT)} {OUT_ZIP.stat().st_size / 1024:.1f} KiB sha256={digest}")


if __name__ == "__main__":
    main()
