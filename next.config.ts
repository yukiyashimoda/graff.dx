import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,

  // 燭台の求人LPは 2026-12-04 から shokudai-recruit.com（Cloudflare）で公開。テスト用の住所は転送する
  async redirects() {
    return [
      { source: "/shokudai-test", destination: "https://shokudai-recruit.com/", permanent: true },
      { source: "/shokudai-test/:path*", destination: "https://shokudai-recruit.com/:path*", permanent: true },
      // 会員制コミュニティ EnZ のデモは 2027-01-02 から Cloudflare Pages（enz-demo.pages.dev）。行き先は変わりうるので一時の転送にする
      { source: "/nest-test-b", destination: "https://enz-demo.pages.dev/", permanent: false },
      { source: "/nest-test-b/:path*", destination: "https://enz-demo.pages.dev/:path*", permanent: false },
    ];
  },

  async rewrites() {
    return [
      // airsig invite links. With the app installed, iOS opens these in the
      // app directly (see public/.well-known/apple-app-site-association);
      // otherwise — or inside an in-app browser like LINE's — this
      // standalone page offers an "open in app" button and install steps.
      { source: "/i/:token", destination: "/airsig/invite.html" },
      // 会員制SNS（NEST・仮）の Stripe 審査用サイト（2026-12-24）
      { source: "/nest-test", destination: "/nest-test/index.html" },
      { source: "/nest-test/", destination: "/nest-test/index.html" },
      { source: "/nest-test/tokushoho", destination: "/nest-test/tokushoho/index.html" },
      { source: "/nest-test/tokushoho/", destination: "/nest-test/tokushoho/index.html" },
      { source: "/nest-test/terms", destination: "/nest-test/terms/index.html" },
      { source: "/nest-test/terms/", destination: "/nest-test/terms/index.html" },
      { source: "/nest-test/privacy", destination: "/nest-test/privacy/index.html" },
      { source: "/nest-test/privacy/", destination: "/nest-test/privacy/index.html" },
      // 審査用サイトの、動きと写真を足した案（2026-12-24）
      { source: "/nest-test-b", destination: "/nest-test-b/index.html" },
      { source: "/nest-test-b/", destination: "/nest-test-b/index.html" },
      { source: "/nest-test-b/tokushoho", destination: "/nest-test-b/tokushoho/index.html" },
      { source: "/nest-test-b/tokushoho/", destination: "/nest-test-b/tokushoho/index.html" },
      { source: "/nest-test-b/terms", destination: "/nest-test-b/terms/index.html" },
      { source: "/nest-test-b/terms/", destination: "/nest-test-b/terms/index.html" },
      { source: "/nest-test-b/privacy", destination: "/nest-test-b/privacy/index.html" },
      { source: "/nest-test-b/privacy/", destination: "/nest-test-b/privacy/index.html" },
      { source: "/abientot-test", destination: "/abientot-test/index.html" },
      { source: "/abientot-test/", destination: "/abientot-test/index.html" },
      { source: "/hibana-test", destination: "/hibana-test/index.html" },
      { source: "/hibana-test/", destination: "/hibana-test/index.html" },
      { source: "/hibana-test/cast", destination: "/hibana-test/cast/index.html" },
      { source: "/hibana-test/cast/", destination: "/hibana-test/cast/index.html" },
      { source: "/hibana-test/staff", destination: "/hibana-test/staff/index.html" },
      { source: "/hibana-test/staff/", destination: "/hibana-test/staff/index.html" },
      { source: "/hills-test", destination: "/hills-test/index.html" },
      { source: "/hills-test/", destination: "/hills-test/index.html" },
      { source: "/lc-hotel-test-b", destination: "/lc-hotel-test-b/index.html" },
      { source: "/lc-hotel-test-b/", destination: "/lc-hotel-test-b/index.html" },
      { source: "/lc-hotel-test-b/front", destination: "/lc-hotel-test-b/front/index.html" },
      { source: "/lc-hotel-test-b/front/", destination: "/lc-hotel-test-b/front/index.html" },
      { source: "/lc-hotel-test-b/fulltime", destination: "/lc-hotel-test-b/fulltime/index.html" },
      { source: "/lc-hotel-test-b/fulltime/", destination: "/lc-hotel-test-b/fulltime/index.html" },
      { source: "/lc-hotel-test-b/breakfast", destination: "/lc-hotel-test-b/breakfast/index.html" },
      { source: "/lc-hotel-test-b/breakfast/", destination: "/lc-hotel-test-b/breakfast/index.html" },
      { source: "/lc-hotel-test-b/story/satomi", destination: "/lc-hotel-test-b/story/satomi/index.html" },
      { source: "/lc-hotel-test-b/story/satomi/", destination: "/lc-hotel-test-b/story/satomi/index.html" },
      { source: "/lc-hotel-test-b/story/yui", destination: "/lc-hotel-test-b/story/yui/index.html" },
      { source: "/lc-hotel-test-b/story/yui/", destination: "/lc-hotel-test-b/story/yui/index.html" },
      { source: "/lc-hotel-test-b/story/kenta", destination: "/lc-hotel-test-b/story/kenta/index.html" },
      { source: "/lc-hotel-test-b/story/kenta/", destination: "/lc-hotel-test-b/story/kenta/index.html" },
      { source: "/lc-hotel-test-b/story/takumi", destination: "/lc-hotel-test-b/story/takumi/index.html" },
      { source: "/lc-hotel-test-b/story/takumi/", destination: "/lc-hotel-test-b/story/takumi/index.html" },
      { source: "/lc-hotel-test", destination: "/lc-hotel-test/index.html" },
      { source: "/lc-hotel-test/", destination: "/lc-hotel-test/index.html" },
      { source: "/lc-hotel-test/front", destination: "/lc-hotel-test/front/index.html" },
      { source: "/lc-hotel-test/front/", destination: "/lc-hotel-test/front/index.html" },
      { source: "/lc-hotel-test/fulltime", destination: "/lc-hotel-test/fulltime/index.html" },
      { source: "/lc-hotel-test/fulltime/", destination: "/lc-hotel-test/fulltime/index.html" },
      { source: "/lc-hotel-test/breakfast", destination: "/lc-hotel-test/breakfast/index.html" },
      { source: "/lc-hotel-test/breakfast/", destination: "/lc-hotel-test/breakfast/index.html" },
      { source: "/lc-hotel-test/story/satomi", destination: "/lc-hotel-test/story/satomi/index.html" },
      { source: "/lc-hotel-test/story/satomi/", destination: "/lc-hotel-test/story/satomi/index.html" },
      { source: "/lc-hotel-test/story/yui", destination: "/lc-hotel-test/story/yui/index.html" },
      { source: "/lc-hotel-test/story/yui/", destination: "/lc-hotel-test/story/yui/index.html" },
      { source: "/lc-hotel-test/story/kenta", destination: "/lc-hotel-test/story/kenta/index.html" },
      { source: "/lc-hotel-test/story/kenta/", destination: "/lc-hotel-test/story/kenta/index.html" },
      { source: "/lc-hotel-test/story/takumi", destination: "/lc-hotel-test/story/takumi/index.html" },
      { source: "/lc-hotel-test/story/takumi/", destination: "/lc-hotel-test/story/takumi/index.html" },
      { source: "/lc-building-test", destination: "/lc-building-test/index.html" },
      { source: "/lc-building-test/", destination: "/lc-building-test/index.html" },
      { source: "/lc-building-test/building", destination: "/lc-building-test/building/index.html" },
      { source: "/lc-building-test/building/", destination: "/lc-building-test/building/index.html" },
      { source: "/lc-building-test/office", destination: "/lc-building-test/office/index.html" },
      { source: "/lc-building-test/office/", destination: "/lc-building-test/office/index.html" },
      { source: "/ecrin-test", destination: "/ecrin-test/index.html" },
      { source: "/ecrin-test/", destination: "/ecrin-test/index.html" },
      { source: "/yuria-test", destination: "/yuria-test/index.html" },
      { source: "/yuria-test/", destination: "/yuria-test/index.html" },
      { source: "/yuria-test/salon/obihiro", destination: "/yuria-test/salon/obihiro.html" },
      { source: "/yuria-test/salon/airuy", destination: "/yuria-test/salon/airuy.html" },
      { source: "/yuria-test/salon/asahikawa", destination: "/yuria-test/salon/asahikawa.html" },
      { source: "/yuria-test/salon/amy", destination: "/yuria-test/salon/amy.html" },
      { source: "/yuria-test/company", destination: "/yuria-test/company.html" },
      { source: "/yuria-test/recruit", destination: "/yuria-test/recruit.html" },
      { source: "/yuria-test/staff", destination: "/yuria-test/staff.html" },
      { source: "/taiki-test", destination: "/taiki-test/index.html" },
      { source: "/taiki-test/", destination: "/taiki-test/index.html" },
      { source: "/kaigo-test", destination: "/kaigo-test/index.html" },
      { source: "/kaigo-test/", destination: "/kaigo-test/index.html" },
      { source: "/hokuei-test", destination: "/hokuei-test/index.html" },
      { source: "/hokuei-test/", destination: "/hokuei-test/index.html" },
      { source: "/hase-test", destination: "/hase-test/index.html" },
      { source: "/hase-test/", destination: "/hase-test/index.html" },
      { source: "/hase-test/products", destination: "/hase-test/products/index.html" },
      { source: "/hase-test/products/", destination: "/hase-test/products/index.html" },
      { source: "/hase-test/company", destination: "/hase-test/company/index.html" },
      { source: "/hase-test/company/", destination: "/hase-test/company/index.html" },
      { source: "/hase-test/service", destination: "/hase-test/service/index.html" },
      { source: "/hase-test/service/", destination: "/hase-test/service/index.html" },
      { source: "/hase-test/recruit", destination: "/hase-test/recruit/index.html" },
      { source: "/hase-test/recruit/", destination: "/hase-test/recruit/index.html" },
      { source: "/hase-test/news", destination: "/hase-test/news/index.html" },
      { source: "/hase-test/news/", destination: "/hase-test/news/index.html" },
      { source: "/hase-test/news/relocation", destination: "/hase-test/news/relocation/index.html" },
      { source: "/hase-test/news/relocation/", destination: "/hase-test/news/relocation/index.html" },
      { source: "/lifenics-test", destination: "/lifenics-test/index.html" },
      { source: "/lifenics-test/", destination: "/lifenics-test/index.html" },
      // 2026-12-19 A/B：a＝職種を選ぶ版（今の公開版と同じ）、b＝「壁を壊せ。」の版（f128290 を戻したもの）
      { source: "/lifenics-test/a", destination: "/lifenics-test/index.html" },
      { source: "/lifenics-test/a/", destination: "/lifenics-test/index.html" },
      { source: "/lifenics-test/b", destination: "/lifenics-test/b/index.html" },
      { source: "/lifenics-test/b/", destination: "/lifenics-test/b/index.html" },
      { source: "/cocodear-test", destination: "/cocodear-test/index.html" },
      { source: "/cocodear-test/", destination: "/cocodear-test/index.html" },
      { source: "/cocodear-test/recruit", destination: "/cocodear-test/recruit/index.html" },
      { source: "/cocodear-test/recruit/", destination: "/cocodear-test/recruit/index.html" },
      { source: "/cocodear-test/v2", destination: "/cocodear-test/v2/index.html" },
      { source: "/cocodear-test/v2/", destination: "/cocodear-test/v2/index.html" },
      { source: "/cocodear-test/v3", destination: "/cocodear-test/v3/index.html" },
      { source: "/cocodear-test/v3/", destination: "/cocodear-test/v3/index.html" },
    ];
  },

  async headers() {
    return [
      {
        // iOS requires JSON for the extensionless association file.
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      {
        // 会社ごとの回答フォーム。検索に出さず、URL の合言葉を外に渡さない
        source: "/kakunin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default nextConfig;
