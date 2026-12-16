#!/usr/bin/env python3
"""DK build gate, v1 (Ittsui Works, MIT licence). Python 3.8 or later, standard library only.

Sends your model's predictions and what really happened to DK (https://ittsuiworks.com/dk) and fails the build when
a pass mark does not hold. Nothing you send is kept.

    python dk_gate.py <data.csv> --config dk-config.json --marks marks.json
    python dk_gate.py <data.csv> --config dk-config.json --lock dk-lock.json [--require-registered]

ITTSUI_KEY (optional): 1,000 calls an hour instead of 30, https://ittsuiworks.com/test#access
Exit code: 0 every mark held, 1 a mark failed or could not be measured, 2 a usage or network problem.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request

API = os.environ.get("ITTSUI_API", "https://ittsuiworks.com/api/v1/dk/analyze")


def main():
    ap = argparse.ArgumentParser(description="DK build gate")
    ap.add_argument("data")
    ap.add_argument("--config", required=True)
    group = ap.add_mutually_exclusive_group(required=True)
    group.add_argument("--marks")
    group.add_argument("--lock")
    ap.add_argument("--require-registered", action="store_true")
    a = ap.parse_args()

    def read(path):
        with open(path, encoding="utf-8") as f:
            return f.read()

    body = {"csv": read(a.data), "config": json.loads(read(a.config))}
    if a.lock:
        body["lock"] = json.loads(read(a.lock))
    else:
        body["marks"] = json.loads(read(a.marks))

    headers = {"content-type": "application/json", "user-agent": "ittsui-dk-gate/1"}
    if os.environ.get("ITTSUI_KEY"):
        headers["authorization"] = "Bearer " + os.environ["ITTSUI_KEY"]
    req = urllib.request.Request(API, data=json.dumps(body).encode(), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            out = json.load(r)
    except urllib.error.HTTPError as e:
        try:
            err = json.load(e)
        except ValueError:
            err = {}
        print("DK refused the request (%s): %s" % (e.code, "; ".join([err.get("error", "")] + err.get("problems", []))), file=sys.stderr)
        sys.exit(2)
    except (urllib.error.URLError, OSError) as e:
        print("DK could not be reached: %s" % e, file=sys.stderr)
        sys.exit(2)

    for m in out["report"]["marks"]:
        what = m["metric"]
        if m.get("column"):
            what += " (%s, %s%s)" % (m["column"], m["kind"], ", " + m["group"] if m.get("group") else "")
        state = "held  " if m["holds"] is True else "FAILED" if m["holds"] is False else "n/a   "
        actual = "not measured" if m["actual"] is None else "%.4g" % m["actual"]
        print("%s %s %s %s   actual %s" % (state, what, m["op"], m["value"], actual))
    lock = out.get("lock") or {}
    registered = lock.get("registered_at")
    if lock:
        print("lock %s…  %s" % (lock["sha256"][:16], "frozen first, registered " + registered if registered else "not registered on the server"))
    print("DK %s · %s rows · evidence SHA-256 %s" % (out["dk"]["version"], out["report"]["data"]["rows_used"], out["evidence_sha256"]))

    if a.require_registered and not registered:
        print("The lock is not registered: nothing shows it was frozen before the data.", file=sys.stderr)
        sys.exit(1)
    sys.exit(0 if out.get("pass") is True else 1)


if __name__ == "__main__":
    main()
