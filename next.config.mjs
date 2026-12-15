/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        // Uploaded files (served by /api/uploads/:path*): prevent MIME
        // sniffing and script execution if opened as a top-level document.
        source: "/api/uploads/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
