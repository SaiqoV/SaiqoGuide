"""Build and check the Windows x64 distribution. Only the Go compiler produces the EXE."""
import argparse
import hashlib
import os
from pathlib import Path
import re
import struct
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
GO = ROOT / "Quellcode"
DIST = ROOT / "dist"
EXE = "SaiqoGuide-PvP.exe"
LAUNCHER = "SaiqoGuide-Update.cmd"
SCRIPT = "Quellcode/Update.js"
DOC = "Anleitung.txt"
FILES = (LAUNCHER, DOC, "CHANGELOG.md", SCRIPT, "Quellcode/nodes.json",
         "Quellcode/main.go", "Quellcode/go.mod")
VERSION = r"(?:0|[1-9][0-9]{0,8})"
TAG = rf"v({VERSION}\.{VERSION}\.{VERSION})"


def get_version(tag):
    if tag is None:
        tag = "v" + (ROOT / "VERSION").read_text(encoding="ascii").strip()
    match = re.fullmatch(TAG, tag)
    if not match:
        raise ValueError("Expected vMAJOR.MINOR.PATCH with decimal components")
    return match[1]


def render(name, version):
    text = (ROOT / name).read_text(encoding="utf-8")
    # Keep the addon compatibility version and historical changelog intact.
    if name in (DOC, SCRIPT):
        pattern = r"(?i)(SaiqoGuide[ /])[0-9]+\.[0-9]+\.[0-9]+"
        text, changes = re.subn(pattern, lambda m: m[1] + version, text)
        if changes != (3 if name == SCRIPT else 1):
            raise ValueError(f"Check the version fields in {name}")
    if name in (DOC, SCRIPT, LAUNCHER):
        text = text.replace("\n", "\r\n")
    return text.encode("utf-8")


def check_exe(data):
    if len(data) < 64 or data[:2] != b"MZ":
        raise ValueError("Missing Windows executable")
    pe = struct.unpack_from("<I", data, 60)[0]
    if (data[pe:pe+6] != b"PE\0\0\x64\x86" or
            data[pe+24:pe+26] != b"\x0b\x02"):
        raise ValueError("Expected a Windows AMD64 PE32+ executable")


def package(version, exe, dest):
    check_exe(exe)
    files = {f"SaiqoGuide/{name}": render(name, version) for name in FILES}
    files[f"SaiqoGuide/{EXE}"] = exe
    dest.mkdir(parents=True, exist_ok=True)
    target = dest / f"SaiqoGuide-{version}-Windows.zip"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path, data in sorted(files.items()):
            archive.writestr(path, data)
    with zipfile.ZipFile(target) as archive:
        if archive.testzip() or sorted(files) != sorted(archive.namelist()):
            raise ValueError("Archive check failed")
        for path, data in files.items():
            if archive.read(path) != data:
                raise ValueError(f"Archive mismatch at {path}")
    sha = hashlib.sha256(target.read_bytes()).hexdigest()
    target.with_suffix(".zip.sha256").write_bytes(f"{sha}  {target.name}\n".encode("ascii"))
    print(f"{target.name}  SHA-256 {sha}")
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tag", help="e.g. v4.9.1 (default from VERSION)")
    version = get_version(parser.parse_args().tag)
    subprocess.run(["node", "tests/launcher.test.cjs"], cwd=ROOT, check=True)
    env = dict(os.environ, CGO_ENABLED="0", GOWORK="off", GOTOOLCHAIN="local")
    subprocess.run(["go", "test", "./..."], cwd=GO, env=env, check=True)
    with tempfile.TemporaryDirectory() as tmp:
        output = Path(tmp) / EXE
        env.update(GOOS="windows", GOARCH="amd64", GOAMD64="v1")
        subprocess.run(["go", "build", "-mod=readonly", "-trimpath", "-buildvcs=false",
                        "-o", str(output), "."], cwd=GO, env=env, check=True)
        package(version, output.read_bytes(), DIST)
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as handle:
            print(f"version={version}", file=handle)


if __name__ == "__main__":
    main()
