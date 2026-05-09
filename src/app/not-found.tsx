import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found | Kingston Orthodontics',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="inner-sec p-50 text-center">
      <div className="container">
        <h1>404 — Page Not Found</h1>
        <p>The page you’re looking for doesn’t exist or has been moved.</p>
        <a href="/" className="btn theme-btn"><span>Back to Home</span></a>
      </div>
    </section>
  );
}
