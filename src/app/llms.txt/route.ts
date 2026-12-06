import { SITE_URL } from "@/lib/site";

/** A plain summary for AI assistants and answer engines (llmstxt.org), so they can point people to the right page. */
export function GET() {
  const body = `# Ittsui Works (一対ワークス)

> Computational models of physical trade work: how long a licensed task takes, what it costs, where the risk sits and which hours stay human, for electrical, HVAC, data-center, marine and robot-support work in the US and Japan. Every claim is tested in a public, pre-registered ledger, failures included.

Operated by Kuchimoto LLC, a Wyoming limited liability company. Ittsui Works builds models of trade work and runs a private personnel and subcontractor sourcing service; it does not perform electrical, HVAC or other contracting work. Contact: contact@ittsuiworks.com

## The model
- [Task model](${SITE_URL}/model): describe the work, get days, paid hours, cost and risk as distributions (P50, P80), the static-table comparison and the human / machine split. Runs in the browser. Starting values are assumptions until calibrated on a client's own records.
- [Tests](${SITE_URL}/tests): the verification ledger, pass marks frozen and pushed before the run; on simulated worlds 6 of 12 frozen tests passed; on 151 real projects (OR&S DSLIB) 0 of 5 passed, and the standard calibrated index won. All failures shown.
- [Recording protocol](${SITE_URL}/protocol): how a licensed trade task is recorded for robot and AI teams (consent, pseudonyms, segments, quality gate), with JSON Schema and validator.
- [Capability map](${SITE_URL}/human): which tasks machines do, assist or leave to people, with a source under each task.
- [Example report](${SITE_URL}/model/report) and [API](${SITE_URL}/model#api): POST ${SITE_URL}/api/v1/model

## Sourcing service (still open)
### For employers
- [Request technicians](${SITE_URL}/request): direct hire (US). A person sources and screens; identity, work history and any license the role requires are checked before anyone is presented, and only with the technician's consent. Placement fees are agreed in writing before the first introduction; nothing is charged on the site.

### For facility owners and general contractors
- [Submit a commercial project](${SITE_URL}/post-project): matched with trade companies licensed for the work, after their license and insurance are checked. The licensed contractor signs with the owner directly.

### For technicians and trade companies
- [Apply](${SITE_URL}/join): introductions to employers hiring the trade and to commercial projects that fit the license, for individual technicians (HVAC, electrical, data center, marine) and licensed subcontractors. No fee to join or apply.
- [Jobs](${SITE_URL}/jobs): live technician jobs and job alerts by email. No fee to apply.

## Other
- [Japanese site](${SITE_URL}/ja)
- [Job feed (XML)](${SITE_URL}/jobs.xml)
- [Terms](${SITE_URL}/terms) and [Privacy](${SITE_URL}/privacy)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
