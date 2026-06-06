/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // السماح بتحميل صور الفرق واللاعبين من api-football والمصادر الأخرى
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.api-sports.io',
      },
      {
        protocol: 'https',
        hostname: 'media-*.api-sports.io',
      },
    ],
  },
};

export default nextConfig;
