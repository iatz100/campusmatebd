// /api/download — hidden-link direct download (Vercel Serverless Function, Node).
// The real APK address is NEVER in this repo or in the page HTML/JS. It lives
// ONLY in the Vercel dashboard: Settings → Environment Variables → APK_URL,
// which points to the GitHub Releases asset for CampusMateBD.apk.
//
// This handler streams the APK through Vercel, so the browser only ever talks
// to campusmatebd.vercel.app — no GitHub link is visible to visitors, and the
// address bar stays on the Vercel domain. The website only links to
// /api/download; the real file URL stays server-side.
const { Readable } = require("stream");

module.exports = async (req, res) => {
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

  // Stream the file so the APK bytes are served by Vercel.
  // Range forwarding lets browsers resume / show progress correctly.
  try {
    const headers = {};
    if (req.headers.range) headers.Range = req.headers.range;

    const upstream = await fetch(fileUrl, { headers, redirect: "follow" });

    if (!upstream.ok && upstream.status !== 206) {
      res.writeHead(502, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Download is not ready yet." }));
    }

    const responseHeaders = {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition": 'attachment; filename="CampusMateBD.apk"',
      "Cache-Control": "no-store",
      "Accept-Ranges": upstream.headers.get("accept-ranges") || "bytes",
    };
    const contentLength = upstream.headers.get("content-length");
    if (contentLength) responseHeaders["Content-Length"] = contentLength;
    const contentRange = upstream.headers.get("content-range");
    if (contentRange) responseHeaders["Content-Range"] = contentRange;

    res.writeHead(upstream.status, responseHeaders);

    if (req.method === "HEAD" || !upstream.body) {
      return res.end();
    }

    Readable.fromWeb(upstream.body).pipe(res);
  } catch (err) {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Download is not ready yet." }));
    } else {
      res.end();
    }
  }
};
