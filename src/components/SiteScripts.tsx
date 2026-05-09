'use client';

import Script from 'next/script';

// Loads the original jQuery + Bootstrap + plugins exactly as the legacy
// site did, in the right order, after hydration.
export default function SiteScripts() {
  return (
    <>
      <Script src="/design/js/jquery-3.5.1.min.js" strategy="afterInteractive" />
      <Script src="/design/js/popper.min.js" strategy="afterInteractive" />
      <Script src="/design/js/bootstrap.min.js" strategy="afterInteractive" />
      <Script src="/design/js/jquery.slimmenu.js" strategy="afterInteractive" />
      <Script src="/design/js/wow.min.js" strategy="afterInteractive" />
      <Script src="/design/js/jquery.validate.js" strategy="afterInteractive" />
      <Script src="/design/js/bootstrap-notify.min.js" strategy="afterInteractive" />
      <Script id="kingston-init" strategy="afterInteractive">
        {`
          (function () {
            function init() {
              if (!window.jQuery) return setTimeout(init, 50);
              var $ = window.jQuery;
              if ($.fn.slimmenu) {
                $('.slimmenu').slimmenu({
                  resizeWidth: '991', collapserTitle: '', animSpeed: 'medium',
                  indentChildren: true, childrenIndenter: '&raquo;'
                });
              }
              if (window.WOW) new WOW().init();
              $(window).on('scroll', function () {
                var s = $(this).scrollTop();
                if (s > 600) $('.scrollup').fadeIn(); else $('.scrollup').fadeOut();
                if (s > 200) $('.header-mobile').addClass('stick'); else $('.header-mobile').removeClass('stick');
              });
              $('.scrollup').on('click', function () {
                $('html,body').animate({ scrollTop: 0 }, 600);
                return false;
              });
            }
            init();
          })();
        `}
      </Script>
    </>
  );
}
