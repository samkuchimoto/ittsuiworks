import { SITE_URL } from "@/lib/site";

/** A plain summary for AI assistants and answer engines (llmstxt.org), so they can point people to the right page. */
export function GET() {
  const body = `# Ittsui Works (一対ワークス)

> HDPH-SE3: an energy-bounded control kernel for robots doing contact-rich physical work. It sits between a robot's AI policy and its motors; its job is that the robot never releases energy it has not stored, through contact, contact loss and unknown loads. Results so far are in simulation (Franka Research 3 model in MuJoCo); hardware validation is planned, not done. Every claim is tested against pass marks frozen before the run, failures included.

Operated by Kuchimoto LLC, a Wyoming limited liability company. Contact: contact@ittsuiworks.com. Data room under NDA: samuel@kuchimoto.com. No patent application is filed yet; the kernel code is private.

## HDPH-SE3
- [Kernel](${SITE_URL}/): Day 0 (7 Dec 2026): 6 of 8 frozen pass marks met. Sampled energy balance held in 50 of 50 push-and-contact-loss runs; top speed after contact loss 0.15 m/s (mark 0.5); with an unknown load and sensor bias, final error 0.54 mm against 7.19 mm for v0.1. Failed: a stricter continuous energy check (4 of 50 runs, each at a joint torque limit, worst 0.000004 J) and the 0.30 ms step-time mark (3.1 ms on a shared laptop).
- [Playground](${SITE_URL}/playground): the recorded official run, replayed: remove the plate and compare four controllers.
- [Technical Note 00](${SITE_URL}/notes/00-day0-audit): every criterion, the lock hash, per-run CSV.
- [EU 2027](${SITE_URL}/eu-2027): Regulation (EU) 2023/1230 applies from 20 January 2027; machine-learning safety functions need a notified body. No conformity is claimed.
- [Diligence](${SITE_URL}/diligence): what the data room holds and how to request it.

## Earlier work: the task model of trade work
- [Task model](${SITE_URL}/model), [tests](${SITE_URL}/tests) (on 151 real projects 0 of 5 passed; a standard method won), [recording protocol](${SITE_URL}/protocol), [capability map](${SITE_URL}/human).

## Other
- [Japanese site](${SITE_URL}/ja)
- [Terms](${SITE_URL}/terms) and [Privacy](${SITE_URL}/privacy)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
