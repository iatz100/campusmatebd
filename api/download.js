// /api/download — hidden-link direct download (Vercel Serverless Function, Node).
// Redirects to the Cloudflare Worker, which streams CampusMateBD.apk.
// This keeps APK bandwidth off Vercel, and the GitHub Releases address
// stays server-side inside the Worker — visitors never see github.com.
// The website only links to /api/download.

module.exports = (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.writeHead(405, { "Content-Type": "text/plain" });
    return res.end("Method not allowed");
  }

  res.writeHead(302, {
    Location: "https://campusmate-download.livesupportbd.workers.dev/",
    "Cache-Control": "no-store",
  });
  return res.end();
};
