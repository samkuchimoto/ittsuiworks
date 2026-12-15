"""Ittsui Works SDK 1.0.0 for Python 3.8+. Standard library only. Docs: https://ittsuiworks.com/developers

    from ittsui import Ittsui
    it = Ittsui()                                   # no key: 30 calls an hour per IP
    failed = it.record.list(status="failed")

A free early-access key (https://ittsuiworks.com/test#access) lifts the limit: Ittsui(key="itk_...").
"""
import hashlib
import json
import urllib.error
import urllib.parse
import urllib.request

VERSION = "1.0.0"


class IttsuiError(Exception):
    def __init__(self, status, body):
        problems = "; ".join(body.get("problems", [])) if isinstance(body, dict) else ""
        super().__init__(f"{status} {body.get('error', 'error') if isinstance(body, dict) else 'error'}{': ' + problems if problems else ''}")
        self.status = status
        self.body = body


class _Part:
    def __init__(self, client):
        self._c = client


class _Record(_Part):
    def _query(self, kind=None, status=None, q=None):
        p = {"lang": self._c.lang, "kind": kind, "status": status, "q": q}
        return self._c._call("GET", "/api/v1/record?" + urllib.parse.urlencode({k: v for k, v in p.items() if v is not None}))

    def list(self, kind=None, status=None, q=None):
        """Questions, frozen tests, instruments, datasets and prior work. kind, status, q filter."""
        return self._query(kind, status, q)["objects"]

    def links(self, kind=None, status=None, q=None):
        return self._query(kind, status, q)["links"]

    def get(self, id):
        return self._c._call("GET", f"/api/v1/record/{urllib.parse.quote(id)}?lang={self._c.lang}")

    def verify(self, id):
        """Downloads a dataset and compares its SHA-256 with the published one."""
        obj = self.get(id)["object"]
        if not obj.get("file") or not obj.get("sha256"):
            raise IttsuiError(400, {"error": "not_a_dataset", "problems": [f'{id} has no file; use a record object of kind "data"']})
        with urllib.request.urlopen(urllib.request.Request(obj["file"], headers={"User-Agent": f"ittsui-python/{VERSION}"}), timeout=60) as r:
            computed = hashlib.sha256(r.read()).hexdigest()
        return {"id": id, "file": obj["file"], "published": obj["sha256"], "computed": computed, "same": computed == obj["sha256"]}


class _Contact(_Part):
    """Ittsui Test · Contact: how hard could a robot press on a person. Simulation; no certification claimed."""

    def schema(self):
        return self._c._call("GET", "/api/v1/contact")

    def evaluate(self, scenario, **options):
        body = {"scenarios": scenario} if isinstance(scenario, list) else {"scenario": scenario}
        return self._c._call("POST", "/api/v1/contact/evaluate", {**body, **options})


class _DK(_Part):
    """DK: a model's predictions against what happened."""

    def schema(self):
        return self._c._call("GET", "/api/v1/dk")

    def analyze(self, config, csv=None, columns=None, rows=None, marks=None, lock=None):
        body = {"config": config, "csv": csv, "columns": columns, "rows": rows, "marks": marks, "lock": lock}
        return self._c._call("POST", "/api/v1/dk/analyze", {k: v for k, v in body.items() if v is not None})


class _Impact(_Part):
    """The Impact lab's simulated pads. Model units, simulation only."""

    def schema(self):
        return self._c._call("GET", "/api/v1/impact")

    def strike(self, impact):
        return self._c._call("POST", "/api/v1/impact", {"impacts": impact} if isinstance(impact, list) else impact)


class Ittsui:
    def __init__(self, key=None, base="https://ittsuiworks.com", lang="en"):
        self.key = key
        self.base = base.rstrip("/")
        self.lang = "ja" if lang == "ja" else "en"
        self.record = _Record(self)
        self.contact = _Contact(self)
        self.dk = _DK(self)
        self.impact = _Impact(self)

    def _call(self, method, path, body=None):
        headers = {"Accept": "application/json", "User-Agent": f"ittsui-python/{VERSION}"}
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode()
        if self.key:
            headers["Authorization"] = f"Bearer {self.key}"
        req = urllib.request.Request(self.base + path, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                out = json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            try:
                out = json.loads(e.read().decode())
            except ValueError:
                out = {"error": "not_json"}
            raise IttsuiError(e.code, out) from None
        if isinstance(out, dict) and out.get("ok") is False:
            raise IttsuiError(200, out)
        return out
