'use client'

import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'

// アクセス解析。回答フォーム（/kakunin/合言葉）では、URL の合言葉を外に送らないために動かさない（2026-12-24）
export default function SiteAnalytics() {
  if (usePathname().startsWith('/kakunin/')) return null
  return (
    <>
      <Analytics />
      {/* GA4（2026-12-20） */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-4W327SMZ6E" strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-4W327SMZ6E');`}
      </Script>
    </>
  )
}
