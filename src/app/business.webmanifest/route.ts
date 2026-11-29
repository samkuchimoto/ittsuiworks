/**
 * The installable app of the Japan platform (28 Nov 2026): a business adds its dashboard to the home screen
 * (ホーム画面に追加) and opens it like an app. No app store and no service worker: notices come by email and LINE.
 * Linked only from the Japan platform's pages; the rest of the site is unchanged.
 */
export function GET() {
  return Response.json(
    {
      name: "一対ワークス ダッシュボード",
      short_name: "一対ワークス",
      description: "案件のご案内、見積、合意内容、請求をスマートフォンで。",
      lang: "ja",
      start_url: "/ja/business?source=app",
      scope: "/ja/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#0f2747",
      icons: [
        { src: "/icons/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icons/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } },
  );
}
