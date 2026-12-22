// /api/download - hidden-link direct download (Vercel Serverless Function, Node).
// The real APK address is NEVER in this repo or in the page HTML/JS. It lives
// ONLY in the Vercel dashboard: Settings > Environment Variables > APK_URL,
// which points to the GitHub Releases asset for CampusMateBD.apk.
//
// This handler replies with a 302 redirect to that address instead of
// streaming the file through Vercel, so the APK bytes are served by GitHub
// and downloads no longer use Vercel bandwidth. The website only ever links
// to /api/download; the GitHub address appears only in this redirect
// response, so it will be visible in the browser download manager while
// the file downloads, but it is not present anywhere on the website itself.
module.exports = (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.writeHead(405, { "Content-Type": "text/plain" });
    return res.end("Method not allowed");
  }

  const fileUrl = process.env.APK_URL;
  if (!fileUrl) {
    res.writeHead(503, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Download is not ready yet." }));
  }

  res.writeHead(302, {
    Location: fileUrl,
    "Cache-Control": "no-store",
  });
  return res.end();
};
