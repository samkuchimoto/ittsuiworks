# ittsui

Client for the [Ittsui Works](https://ittsuiworks.com) research record and instruments. Python 3.8+, standard
library only.

```sh
pip install ittsui
```

```python
from ittsui import Ittsui

it = Ittsui()  # no key: 30 calls an hour per IP

# Every frozen test that failed. Failures are kept and returned like passes.
failed = it.record.list(kind="test", status="failed")

# Download a published dataset and recompute its SHA-256 against the published one.
check = it.record.verify("v1-folds")
print(check["same"])

# Run an instrument on your own numbers.
out = it.contact.evaluate({
    "mode": "clamping", "robot_mass_kg": 12, "speed_mm_s": 100,
    "latency_ms": 40, "force_limit_N": 125,
})
print(out["results"][0]["pass"], out["results"][0]["verdict"])
```

| Part | Methods | What it does |
| --- | --- | --- |
| `record` | `list`, `links`, `get`, `verify` | Questions, frozen tests, instruments, datasets and prior work, and how they link |
| `contact` | `schema`, `evaluate` | Robot contact scenarios against a force limit |
| `dk` | `schema`, `analyze` | Any model's predictions against what happened |
| `impact` | `schema`, `strike` | Impacts on the Impact lab's pads (simulation) |

A free early-access key (<https://ittsuiworks.com/test#access>) raises the limit to 1,000 calls an hour:
`Ittsui(key="itk_...")`. No payment is taken.

The same tools for AI agents, over MCP: `https://ittsuiworks.com/api/mcp`

Docs, the API reference and the OpenAPI file: <https://ittsuiworks.com/developers>

Licence: MIT, for this client library only.
