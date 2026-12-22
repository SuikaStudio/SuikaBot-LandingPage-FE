import Script from 'next/script'
import { config } from '@/lib/config'

export function Analytics() {
  if (config.siteEnv !== 'production') return null
  const cf = config.cfBeacon
  const clarity = config.clarityId
  return (
    <>
      {cf ? (
        <Script
          strategy="afterInteractive"
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: cf })}
        />
      ) : null}
      {clarity ? (
        <Script id="clarity-init" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarity)});`}
        </Script>
      ) : null}
    </>
  )
}
