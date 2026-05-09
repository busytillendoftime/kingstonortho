import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thank You | Kingston Orthodontics',
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <section className="inner-sec p-50 text-center">
      <div className="container">
        <h1>Thank you!</h1>
        <p>Your message has been sent successfully. Our team will be in touch shortly.</p>
        <a href="/" className="btn theme-btn"><span>Back to Home</span></a>
      </div>
    </section>
  );
}
