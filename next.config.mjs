import fs from 'node:fs';
import path from 'node:path';

// Load DB-driven redirects (parsed from kingstonorthoco_ko_db.sql at build/import time)
let dbRedirects = [];
try {
  const file = path.join(process.cwd(), 'content', 'redirects.json');
  if (fs.existsSync(file)) {
    dbRedirects = JSON.parse(fs.readFileSync(file, 'utf8'));
  }
} catch {}

// Hard-coded legacy 301 redirects (mirrors public_html/.htaccess)
const htaccessRedirects = [
  { source: '/referral', destination: '/dentist-referral', statusCode: 301 },
  { source: '/hygiene', destination: '/dental-hygiene', statusCode: 301 },
  { source: '/jaw-surgery', destination: '/orthognathic-surgery-or-jaw-surgery', statusCode: 301 },
  { source: '/mouth-guard', destination: '/mouthguard', statusCode: 301 },
  { source: '/mouth-guards', destination: '/mouthguard', statusCode: 301 },
  { source: '/gold-chain-bonding-for-buried', destination: '/gold-chain-bonding-for-buried-teeth', statusCode: 301 },
  { source: '/teeth-whitening', destination: '/teeth-whitening-kingston', statusCode: 301 },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: { unoptimized: true }, // we use raw <img> tags from the original design
  async redirects() {
    const fromDb = dbRedirects
      .filter((r) => r.from && r.to && r.from !== r.to)
      .map((r) => ({ source: r.from, destination: r.to, statusCode: 301 }));
    return [...htaccessRedirects, ...fromDb];
  },
};

export default nextConfig;
