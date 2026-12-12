#!/usr/bin/env python3
"""Check the public origin's real API routes without writing learner data."""
import argparse
import json
import sys
from urllib.request import Request, urlopen

CHECKS = {
    "/api/v1/auth/me": lambda x: isinstance(x, dict) and "id" in x,
    "/api/v1/progress/dashboard": lambda x: isinstance(x, dict) and "stats" in x,
    "/api/v1/leaderboard": lambda x: isinstance(x, list),
    "/api/learning/topic": lambda x: isinstance(x, dict),
    "/api/classroom/status": lambda x: isinstance(x, dict),
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin", help="Public HTTPS origin, without path")
    args = parser.parse_args()
    failures = 0
    for path, valid in CHECKS.items():
        try:
            req = Request(args.origin.rstrip("/") + path, headers={"Accept": "application/json"})
            with urlopen(req, timeout=15) as res:
                data = json.load(res)
                if not valid(data):
                    raise ValueError("Unexpected response schema")
                print(f"PASS {path}: HTTP {res.status}, JSON")
        except Exception as exc:
            failures += 1
            print(f"FAIL {path}: {exc}", file=sys.stderr)
    return 1 if failures else 0

if __name__ == "__main__":
    sys.exit(main())
