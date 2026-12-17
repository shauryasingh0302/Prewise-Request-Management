import type { NextConfig } from 'next';

// Keep a production build from overwriting a running development server's chunks.
const config: NextConfig = {
  distDir: process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
};

export default config;
