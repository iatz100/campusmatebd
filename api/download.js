// /api/download — hidden-link direct download (Vercel Serverless Function, Node).
// Fetches the APK from GitHub Releases server-side and streams it through
// this endpoint, so downloaders only ever see /api/download — never a
// redirect to github.com (or anywhere else).

const { Readable } = require("stream");
const { pipeline } = require("stream/promises");

const APK_URL =
  "https://github.com/iatz100/campusmatebd/releases/download/v1.1.30%2B31/CampusMateBD.apk";
const APK_FILENAME = "CampusMateBD.apk";

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.writeHead(405, { "Content-Type": "text/plain" });
    return res.end("Method not allowed");
  }

  const upstreamHeaders = {};
  if (req.headers.range) upstreamHeaders.Range = req.headers.range;
  if (req.headers["if-range"]) upstreamHeaders["If-Range"] = req.headers["if-range"];

  let upstream;
  try {
    // Redirects are followed here, server-side; the client is never sent to GitHub.
    upstream = await fetch(APK_URL, {
      method: req.method,
      headers: upstreamHeaders,
      redirect: "follow",
    });
  } catch {
    res.writeHead(502, { "Content-Type": "text/plain", "Cache-Control": "no-store" });
    return res.end("Download unavailable");
  }

  if (!upstream.ok) {
    // Pass through 416 (range not satisfiable); hide upstream details otherwise.
    const status = upstream.status === 416 ? 416 : 502;
    const headers = { "Content-Type": "text/plain", "Cache-Control": "no-store" };
    const contentRange = upstream.headers.get("content-range");
    if (status === 416 && contentRange) headers["Content-Range"] = contentRange;
    if (upstream.body) await upstream.body.cancel().catch(() => {});
    res.writeHead(status, headers);
    return res.end(status === 416 ? "Range not satisfiable" : "Download unavailable");
  }

  const headers = {
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": `attachment; filename="${APK_FILENAME}"`,
    "Accept-Ranges": upstream.headers.get("accept-ranges") || "bytes",
    "Cache-Control": "no-store",
  };
  for (const name of ["content-length", "content-range", "etag", "last-modified"]) {
    const value = upstream.headers.get(name);
    if (value) headers[name] = value;
  }

  res.writeHead(upstream.status, headers); // 200, or 206 for a Range request

  if (req.method === "HEAD" || !upstream.body) return res.end();

  try {
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch {
    // Client disconnected or upstream failed mid-stream; headers already sent.
    res.destroy();
  }
};
