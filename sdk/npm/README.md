# ittsui

Client for the [Ittsui Works](https://ittsuiworks.com) research record and instruments. No dependencies. Browsers,
Node 20+, Deno and Bun. TypeScript types included.

```sh
npm install ittsui
```

```js
import { Ittsui } from "ittsui";

const it = new Ittsui(); // no key: 30 calls an hour per IP

// Every frozen test that failed. Failures are kept and returned like passes.
const failed = await it.record.list({ kind: "test", status: "failed" });

// Download a published dataset and recompute its SHA-256 against the published one.
const check = await it.record.verify("v1-folds");
console.log(check.same);

// Run an instrument on your own numbers.
const { results } = await it.contact.evaluate({
  mode: "clamping", robot_mass_kg: 12, speed_mm_s: 100, latency_ms: 40, force_limit_N: 125,
});
console.log(results[0].pass, results[0].verdict);
```

| Part | Methods | What it does |
| --- | --- | --- |
| `record` | `list`, `links`, `get`, `verify` | Questions, frozen tests, instruments, datasets and prior work, and how they link |
| `contact` | `schema`, `evaluate` | Robot contact scenarios against a force limit |
| `dk` | `schema`, `analyze` | Any model's predictions against what happened |
| `impact` | `schema`, `strike` | Impacts on the Impact lab's pads (simulation) |

A free early-access key (<https://ittsuiworks.com/test#access>) raises the limit to 1,000 calls an hour:
`new Ittsui({ key: "itk_..." })`. No payment is taken.

The same tools for AI agents, over MCP:

```sh
claude mcp add --transport http ittsui https://ittsuiworks.com/api/mcp
```

Docs, the API reference and the OpenAPI file: <https://ittsuiworks.com/developers>

Licence: MIT, for this client library only.
