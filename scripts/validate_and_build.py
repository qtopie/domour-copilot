#!/usr/bin/env python3
"""Validate registry manifests (vendor/plugins + community/plugins), verify remote SHA-256/archive safety, and build plugins/index.json."""

import argparse
import hashlib
import io
import json
import os
import re
import sys
import tarfile
import urllib.request
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(ROOT, "plugins.json")
CDN_BASE = "https://cdn.jsdelivr.net/gh/qtopie/domour-copilot@registry"
SHA256_RE = re.compile(r"^[0-9a-f]{64}$")
SOURCES = ("vendor", "community")


def validate_manifest(pkg_dir_name: str, data: dict) -> list[str]:
    errs = []
    pid = data.get("id")
    if not isinstance(pid, str) or not pid.strip():
        errs.append("missing non-empty 'id'")
    elif pid != pkg_dir_name:
        errs.append(f"manifest id {pid!r} does not match directory {pkg_dir_name!r}")

    for field in ("name", "version"):
        val = data.get(field)
        if not isinstance(val, str) or not val.strip():
            errs.append(f"missing non-empty '{field}'")

    locales = data.get("locales")
    if locales is not None:
        if not isinstance(locales, dict):
            errs.append("'locales' must be an object mapping locale codes (e.g. 'en', 'zh-CN')")
        else:
            for lang, loc_obj in locales.items():
                if not isinstance(loc_obj, dict) or not isinstance(loc_obj.get("name"), str) or not loc_obj["name"].strip():
                    errs.append(f"locales[{lang!r}].name must be a non-empty string")
                if not isinstance(loc_obj.get("description", ""), str):
                    errs.append(f"locales[{lang!r}].description must be a string")

    downloads = data.get("downloads")
    if not isinstance(downloads, dict) or not downloads:
        errs.append("missing non-empty 'downloads' map")
    else:
        for plat, dl in downloads.items():
            if not isinstance(dl, dict):
                errs.append(f"downloads[{plat!r}] must be an object")
                continue
            url = (dl.get("url") or "").strip()
            sha = (dl.get("sha256") or "").strip().lower()
            if not url.startswith("https://"):
                errs.append(f"downloads[{plat!r}].url must start with https://")
            if not SHA256_RE.match(sha):
                errs.append(f"downloads[{plat!r}].sha256 must be 64 lowercase hex chars")
            mirrors = dl.get("mirrors")
            if mirrors is not None:
                if not isinstance(mirrors, list) or any(not isinstance(m, str) or not m.startswith("https://") for m in mirrors):
                    errs.append(f"downloads[{plat!r}].mirrors must be a list of https:// URLs")
    return errs


def verify_remote_archive(url: str, expected_sha: str) -> None:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "domour-registry-ci/1.0", "Cache-Control": "no-cache"},
    )
    h = hashlib.sha256()
    buf = io.BytesIO()
    with urllib.request.urlopen(req, timeout=120) as resp:
        while True:
            chunk = resp.read(65536)
            if not chunk:
                break
            h.update(chunk)
            buf.write(chunk)
    actual = h.hexdigest()
    if actual != expected_sha:
        raise ValueError(f"sha256 mismatch for {url}: expected {expected_sha}, got {actual}")

    buf.seek(0)
    if url.endswith(".zip"):
        with zipfile.ZipFile(buf) as zf:
            for name in zf.namelist():
                if name.startswith("/") or ".." in name.split("/"):
                    raise ValueError(f"unsafe zip entry path: {name}")
    elif url.endswith(".tar.gz") or url.endswith(".tgz"):
        with tarfile.open(fileobj=buf, mode="r:gz") as tf:
            for m in tf.getmembers():
                if m.name.startswith("/") or ".." in m.name.split("/"):
                    raise ValueError(f"unsafe tar entry path: {m.name}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify-remote", nargs="*", default=None, help="Verify remote archives for given plugin IDs (or all if empty)")
    parser.add_argument("--write-index", action="store_true", help="Write regenerated plugins/index.json")
    args = parser.parse_args()

    slim_plugins = []
    seen_ids: dict[str, str] = {}
    failures = 0
    verify_set = set(args.verify_remote) if args.verify_remote is not None else None

    for source in SOURCES:
        src_dir = os.path.join(ROOT, source, "plugins")
        if not os.path.isdir(src_dir):
            continue
        for pkg_name in sorted(os.listdir(src_dir)):
            pkg_path = os.path.join(src_dir, pkg_name)
            if not os.path.isdir(pkg_path) or pkg_name.startswith("."):
                continue
            mpath = os.path.join(pkg_path, "manifest.json")
            if not os.path.isfile(mpath):
                print(f"[FAIL] {source}/plugins/{pkg_name}: missing manifest.json", file=sys.stderr)
                failures += 1
                continue
            try:
                with open(mpath, "r", encoding="utf-8") as f:
                    data = json.load(f)
            except Exception as exc:
                print(f"[FAIL] {source}/plugins/{pkg_name}: invalid JSON: {exc}", file=sys.stderr)
                failures += 1
                continue

            errs = validate_manifest(pkg_name, data)
            if errs:
                for e in errs:
                    print(f"[FAIL] {source}/plugins/{pkg_name}: {e}", file=sys.stderr)
                failures += 1
                continue

            pid = data["id"]
            if pid in seen_ids:
                print(f"[FAIL] {source}/plugins/{pid}: duplicate plugin id (already in {seen_ids[pid]})", file=sys.stderr)
                failures += 1
                continue
            seen_ids[pid] = source

            if verify_set is not None and (len(verify_set) == 0 or pid in verify_set):
                for plat, dl in data["downloads"].items():
                    try:
                        verify_remote_archive(dl["url"].strip(), dl["sha256"].strip().lower())
                        print(f"[PASS] {source}/plugins/{pid} [{plat}] verified")
                    except Exception as exc:
                        print(f"[FAIL] {source}/plugins/{pid} [{plat}]: {exc}", file=sys.stderr)
                        failures += 1

            entry = {
                "id": pid,
                "name": data["name"],
                "version": data["version"],
                "source": source,
                "manifest_url": f"{CDN_BASE}/{source}/plugins/{pid}/manifest.json",
            }
            for k in ("type", "category", "description", "locales"):
                if data.get(k):
                    entry[k] = data[k]
            slim_plugins.append(entry)

    if args.write_index and failures == 0:
        os.makedirs(os.path.dirname(INDEX_PATH), exist_ok=True)
        out = {
            "version": 1,
            "manifest_url_template": f"{CDN_BASE}/vendor/plugins/{{id}}/manifest.json",
            "plugins": slim_plugins,
        }
        with open(INDEX_PATH, "w", encoding="utf-8") as f:
            json.dump(out, f, indent=2, ensure_ascii=False)
            f.write("\n")
        print(f"[OK] wrote {INDEX_PATH} ({len(slim_plugins)} plugins)")

    return 1 if failures > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
