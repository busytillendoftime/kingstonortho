'use client';

import { useEffect, useRef } from 'react';

/**
 * Renders pre-rendered HTML produced by scripts/render-blade.mjs.
 * Marked client-side so we can re-bind any inline jQuery handlers in the HTML
 * (forms, accordions etc) after mount via the global `bindLegacyForms` helper.
 */
export default function RenderedHtml({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Wire up any <form id="contact-form|home-appointment|popup-contact-form">
    // found in the embedded HTML to the /api/contact endpoint.
    const root = ref.current;
    if (!root) return;
    const forms = root.querySelectorAll<HTMLFormElement>(
      'form#contact-form, form#home-appointment, form#referral-form, form#subscriber-form'
    );
    forms.forEach((f) => bindContactForm(f));
  }, [html]);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

function bindContactForm(form: HTMLFormElement) {
  if ((form as any).__bound) return;
  (form as any).__bound = true;
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"], #btn-submit, #btn-submit2');
    const orig = btn?.innerHTML;
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>Sending…</span>'; }

    const endpoint =
      form.id === 'subscriber-form' ? '/api/subscriber' :
      form.id === 'referral-form'   ? '/api/callback'   :
      /* default */                   '/api/contact';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.status) {
        window.location.href = '/thank-you';
        return;
      }
      if (res.status === 422 && json.errors) {
        Object.entries(json.errors).forEach(([k, v]) => {
          const e = form.querySelector(`#${k}_error`);
          if (e) (e as HTMLElement).textContent = String(v);
        });
      } else {
        alert(json.danger || 'Could not send your message. Please try again.');
      }
    } catch {
      alert('Network error. Please try again.');
    } finally {
      if (btn) { btn.disabled = false; if (orig) btn.innerHTML = orig; }
    }
  });
}
