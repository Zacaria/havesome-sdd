"""Command line: only the scanner is implemented at present."""
import argparse
from .scrub import scan


def main():
    parser = argparse.ArgumentParser(prog='sdd')
    sub = parser.add_subparsers(dest='command', required=True)
    scan_parser = sub.add_parser('scan')
    scan_parser.add_argument('path')
    args = parser.parse_args()
    try:
        findings = scan(args.path)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    for path, line in findings:
        print(f'{path}:{line}')
    return int(bool(findings))


if __name__ == '__main__':
    raise SystemExit(main())
