import type { Metadata } from 'next';
import { getOption } from '@/lib/content';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import SiteScripts from '@/components/SiteScripts';
import Script from 'next/script';

export const metadata: Metadata = {
  title: { default: 'Kingston Orthodontics', template: '%s | Kingston Orthodontics' },
  description: 'Private Orthodontist London - Children & Adults - Kingston Orthodontics.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kingstonortho.co.uk'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const favicon = getOption('site_favicon');
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        {favicon && <link rel="icon" href={`/storage/${favicon}`} type="image/png" />}

        {/* Original CSS chain (preserved verbatim) */}
        <link rel="stylesheet" href="/design/css/bootstrap.min.css" />
        <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css" />
        <link rel="stylesheet" href="/design/css/slim.css" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" />
        <link rel="stylesheet" href="/design/css/style.css" />
        <link rel="stylesheet" href="/design/css/responsive.css" />
        <link rel="stylesheet" href="/design/css/jquery.fancybox.min.css" />
        <link rel="stylesheet" href="/design/css/animate.min.css" />
        <link rel="stylesheet" href="/design/css/popup.css" />

        {/* Google Tag Manager */}
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WFWMQQZ2');`}
        </Script>

        {/* Google Analytics 4 */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-SE829NCRBE" strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);} 
gtag('js', new Date()); 
gtag('config', 'G-SE829NCRBE');`}
        </Script>
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WFWMQQZ2"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>

        <Header />
        {children}
        <Footer />
        <BookingModal />

        <a href="" className="scrollup"><i className="fa fa-angle-up" aria-hidden="true" /></a>

        <SiteScripts />
      </body>
    </html>
  );
}
