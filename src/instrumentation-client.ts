import { initBotId } from "botid/client/core";

/**
 * Vercel BotID (https://vercel.com/docs/botid, 22 Nov 2026): an invisible check that the deal order comes from a
 * person's browser. No keys, no account, free (Basic) on every Vercel plan. Every route that calls checkBotId() on the
 * server must be listed here, or that check fails.
 */
initBotId({
  protect: [
    { path: "/api/deal-order", method: "POST" },
    // The human force of physical AI (30 Nov 2026): company requests and the Field Data pilot.
    { path: "/api/physical-ai", method: "POST" },
    // Task model orders (6 Dec 2026): report, API key, protocol licence, recording pilot.
    { path: "/api/model-order", method: "POST" },
    // Japan platform forms (28 Nov 2026): registration, project inquiry, sign-in link.
    { path: "/api/jp/register", method: "POST" },
    { path: "/api/jp/inquiry", method: "POST" },
    { path: "/api/jp/signin", method: "POST" },
    // Ittsui Test (9 Dec 2026): early-access keys and feedback.
    { path: "/api/test-access", method: "POST" },
    { path: "/api/test-feedback", method: "POST" },
    // DK (10 Dec 2026): freezing a prediction from the page.
    { path: "/api/v1/dk/lock", method: "POST" },
    // Impact lab (15 Dec 2026): visitors' strikes for the public record "Find where it fails".
    { path: "/api/lab/strikes", method: "POST" },
  ],
});
