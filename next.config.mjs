/** @type {import('next').NextConfig} */
const config = {
  // Keep production builds separate from a running local dev server.
  distDir: process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
};

export default config;
