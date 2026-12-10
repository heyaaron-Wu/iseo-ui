"""Copy the reviewed standalone website into a new Pages artifact directory."""

from argparse import ArgumentParser
from pathlib import Path
from shutil import copyfile


SITE = Path(__file__).resolve().parents[1] / "site"
PAGES_FILES = ("index.html", "index.zh-CN.html", "site.mjs", "styles.css")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    output = parser.parse_args().out

    entries = sorted(SITE.iterdir())
    if [path.name for path in entries] != sorted(PAGES_FILES):
        parser.error("The site tree differs from the reviewed Pages file list.")
    if any(path.is_symlink() or not path.is_file() for path in entries):
        parser.error("Pages inputs must be regular files.")
    if output.exists() or output.is_symlink():
        parser.error("Choose a new output directory.")

    output.mkdir(parents=True, exist_ok=False)
    for source in entries:
        copyfile(source, output / source.name)
    print(f"Prepared {len(entries)} Pages files in {output}.")


if __name__ == "__main__":
    main()
