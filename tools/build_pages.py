"""Build the exact reviewed static website under the existing Pages workflow."""

from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path


def inventory(site):
    if not site.is_dir() or site.is_symlink() or site.is_junction():
        raise ValueError("Expected a regular site directory.")
    files = {}
    for entry in sorted(site.rglob("*")):
        name = entry.relative_to(site).as_posix()
        if entry.is_symlink() or entry.is_junction() or any(part.startswith(".") for part in Path(name).parts):
            raise ValueError(f"Unexpected linked or hidden input: {name}")
        if entry.is_dir():
            continue
        if not entry.is_file():
            raise ValueError(f"Expected a regular file: {name}")
        files[name] = entry.read_bytes()
    return files


def manifest(files):
    return {name: sha256(data).hexdigest() for name, data in sorted(files.items())}


def build(site, expected, output):
    files = inventory(site)
    actual = manifest(files)
    if not expected or actual != expected:
        unexpected = sorted(actual.keys() - expected.keys())
        missing = sorted(expected.keys() - actual.keys())
        changed = sorted(name for name in actual.keys() & expected.keys() if actual[name] != expected[name])
        raise ValueError(f"Pages inputs differ from the manifest. Extra: {unexpected}; missing: {missing}; changed: {changed}.")
    if output.resolve().is_relative_to(site.resolve()):
        raise ValueError("Choose an output directory outside the site.")
    output.mkdir(parents=True, exist_ok=False)
    for name, data in files.items():
        path = output / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return actual


def main():
    root = Path(__file__).resolve().parents[1]
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=root / "site")
    parser.add_argument("--manifest", type=Path, default=root / "pages-files.json")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    try:
        files = build(args.site, json.loads(args.manifest.read_text(encoding="utf-8")), args.out)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(f"Prepared {len(files)} Pages files.")


if __name__ == "__main__":
    main()
