const SUPABASE_URL = "https://hndufhkxcommlxbzlhuf.supabase.co";
const SITE_URL = "https://campusmatebd.vercel.app";
const RESERVED = new Set(["api", "index", "profile", "download", "favicon.ico", "robots.txt", "sitemap.xml", "manifest.json", "assets", "static"]);

function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function photoUrl(photo) {
  if (!photo) return "";
  const p = String(photo).trim();
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  const clean = p.replace(/^\/+/, "");
  if (clean.indexOf("storage/v1/") === 0) return SUPABASE_URL + "/" + clean;
  return SUPABASE_URL + "/storage/v1/object/public/" + clean.split("/").map(encodeURIComponent).join("/");
}

function popupStyles() {
  return `<style>
.cmb-profile-overlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px 16px;background:rgba(10,32,22,.58);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);overflow-y:auto;font-family:"Hind Siliguri",system-ui,-apple-system,"Segoe UI",sans-serif;animation:cmb-fade .3s ease both}
.cmb-profile-card{position:relative;width:100%;max-width:410px;background:#fff;border-radius:28px;padding:38px 28px 28px;text-align:center;box-shadow:0 30px 80px rgba(6,30,18,.4);animation:cmb-pop .38s cubic-bezier(.2,1.4,.4,1) both;overflow:hidden}
.cmb-profile-card:before{content:"";position:absolute;top:0;left:0;right:0;height:7px;background:linear-gradient(90deg,#1e7a4b,#34c47c 55%,#f5b53f)}
.cmb-profile-close{position:absolute;top:14px;right:14px;width:36px;height:36px;border:none;border-radius:50%;background:#eef6f1;color:#42604f;font-size:17px;line-height:1;cursor:pointer}
.cmb-profile-close:hover{background:#e0efe6}
.cmb-profile-badge{display:inline-block;background:#e8f5ee;color:#1e7a4b;font-weight:700;font-size:13.5px;padding:6px 14px;border-radius:999px;margin-bottom:20px}
.cmb-profile-avatar{width:112px;height:112px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 16px;border:4px solid #e8f5ee;box-shadow:0 10px 28px rgba(30,122,75,.28);background:#e8f5ee}
.cmb-profile-initial{width:112px;height:112px;border-radius:50%;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#1e7a4b,#14532d);color:#fff;font-size:46px;font-weight:700;border:4px solid #e8f5ee;box-shadow:0 10px 28px rgba(30,122,75,.28)}
.cmb-profile-nf-icon{width:92px;height:92px;border-radius:50%;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;background:#e8f5ee;font-size:44px}
.cmb-profile-name{margin:0;font-size:28px;line-height:1.25;color:#0f2a1e;font-weight:700;word-break:break-word}
.cmb-profile-username{color:#1e7a4b;font-weight:700;font-size:17px;margin-top:4px;word-break:break-all}
.cmb-profile-inst{color:#4c6a5a;font-size:16px;margin-top:12px;line-height:1.55}
.cmb-profile-course{color:#637794;font-size:15px;margin-top:2px;line-height:1.5}
.cmb-profile-sub{color:#637794;font-size:16px;margin-top:10px;line-height:1.65}
.cmb-profile-actions{margin-top:26px;display:flex;flex-direction:column;gap:12px}
.cmb-profile-btn{display:block;width:100%;box-sizing:border-box;padding:17px 20px;border-radius:17px;font-size:19px;font-weight:700;text-decoration:none;text-align:center;cursor:pointer;font-family:inherit}
.cmb-profile-btn-download{background:linear-gradient(135deg,#23935a,#1e7a4b 55%,#166534);color:#fff;border:none;box-shadow:0 14px 30px rgba(30,122,75,.38)}
.cmb-profile-btn-download:hover{filter:brightness(1.06)}
.cmb-profile-btn-open{background:#e8f5ee;color:#1e7a4b;border:1.5px solid #1e7a4b}
.cmb-profile-btn-open:hover{background:#d9efe2}
.cmb-profile-hint{color:#8aa294;font-size:13.5px;margin-top:16px;line-height:1.55;min-height:20px}
@keyframes cmb-fade{from{opacity:0}to{opacity:1}}
@keyframes cmb-pop{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}
@media (max-width:480px){.cmb-profile-card{padding:34px 22px 24px;border-radius:24px}.cmb-profile-avatar,.cmb-profile-initial{width:98px;height:98px}.cmb-profile-name{font-size:25px}}
</style>`;
}

function popupScript(username, autoOpen) {
  const config = JSON.stringify({
    username: username || "",
    autoOpen: !!autoOpen,
    profileUrl: SITE_URL + "/" + encodeURIComponent(username || ""),
  }).replace(/</g, "\\u003c");
  return `<script>(function(){
var cfg=${config};
var overlay=document.getElementById("cmb-profile-overlay");
if(!overlay)return;
var prevOverflow=document.body.style.overflow;
document.body.style.overflow="hidden";
function closePopup(){overlay.style.display="none";document.body.style.overflow=prevOverflow;}
var closers=overlay.querySelectorAll("[data-cmb-close]");
for(var i=0;i<closers.length;i++){closers[i].addEventListener("click",closePopup);}
overlay.addEventListener("click",function(e){if(e.target===overlay)closePopup();});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closePopup();});
if(!cfg.autoOpen||!cfg.username)return;
var hint=document.getElementById("cmb-profile-hint");
function showHint(){if(hint)hint.textContent="অ্যাপ না খুললে \u201Cঅ্যাপে খুলুন\u201D চাপুন, অথবা অ্যাপ ডাউনলোড করুন।";}
if(/[?&]app=0(?:&|$)/.test(window.location.search)){showHint();return;}
var ua=navigator.userAgent||"";
var isAndroid=/Android/i.test(ua);
var isMobile=isAndroid||/iPhone|iPad|iPod/i.test(ua);
if(!isMobile){showHint();return;}
try{
  var triedKey="cmb-app-tried-"+cfg.username;
  if(window.sessionStorage&&sessionStorage.getItem(triedKey)){showHint();return;}
  if(window.sessionStorage)sessionStorage.setItem(triedKey,"1");
}catch(e){}
var opened=false;
document.addEventListener("visibilitychange",function(){if(document.hidden)opened=true;});
window.addEventListener("pagehide",function(){opened=true;});
setTimeout(function(){
  if(document.hidden)return;
  var enc=encodeURIComponent(cfg.username);
  if(isAndroid){
    window.location.href="intent://u/"+enc+"#Intent;scheme=campusmatebd;S.browser_fallback_url="+encodeURIComponent(cfg.profileUrl+"?app=0")+";end";
  }else{
    var frame=document.createElement("iframe");
    frame.style.display="none";
    frame.setAttribute("aria-hidden","true");
    frame.src="campusmatebd://u/"+enc;
    document.body.appendChild(frame);
    setTimeout(function(){
      if(frame.parentNode)frame.parentNode.removeChild(frame);
      if(!opened&&!document.hidden)showHint();
    },1800);
  }
},700);
})();</` + `script>`;
}

function profilePopup(user, username) {
  const name = user.name || username;
  const uname = user.username || username;
  const img = photoUrl(user.photo_url);
  const avatar = img
    ? `<img class="cmb-profile-avatar" src="${esc(img)}" alt="${esc(name)}">`
    : `<div class="cmb-profile-initial">${esc(String(name).trim().charAt(0).toUpperCase() || "?")}</div>`;
  const inst = user.institution ? `<p class="cmb-profile-inst">📍 ${esc(user.institution)}</p>` : "";
  const course = user.course ? `<p class="cmb-profile-course">🎓 ${esc(user.course)}</p>` : "";
  return `<div class="cmb-profile-overlay" id="cmb-profile-overlay">
  <div class="cmb-profile-card" role="dialog" aria-modal="true" aria-label="${esc(name)}">
    <button type="button" class="cmb-profile-close" data-cmb-close aria-label="বন্ধ করুন">✕</button>
    <span class="cmb-profile-badge">🎓 CampusMate BD প্রোফাইল</span>
    ${avatar}
    <h1 class="cmb-profile-name">${esc(name)}</h1>
    <div class="cmb-profile-username">@${esc(uname)}</div>
    ${inst}${course}
    <div class="cmb-profile-actions">
      <a class="cmb-profile-btn cmb-profile-btn-download" href="/api/download">⬇️ অ্যাপ ডাউনলোড করুন</a>
      <a class="cmb-profile-btn cmb-profile-btn-open" href="campusmatebd://u/${encodeURIComponent(uname)}">📱 অ্যাপে খুলুন</a>
    </div>
    <p class="cmb-profile-hint" id="cmb-profile-hint">অ্যাপ থাকলে automatically অ্যাপে খোলার চেষ্টা করা হচ্ছে…</p>
  </div>
</div>`;
}

function notFoundPopup(username) {
  const uname = username ? `<div class="cmb-profile-username">@${esc(username)}</div>` : "";
  return `<div class="cmb-profile-overlay" id="cmb-profile-overlay">
  <div class="cmb-profile-card" role="dialog" aria-modal="true" aria-label="ব্যবহারকারী পাওয়া যায়নি">
    <button type="button" class="cmb-profile-close" data-cmb-close aria-label="বন্ধ করুন">✕</button>
    <span class="cmb-profile-badge">🎓 CampusMate BD</span>
    <div class="cmb-profile-nf-icon">🔍</div>
    <h1 class="cmb-profile-name">ব্যবহারকারী পাওয়া যায়নি</h1>
    ${uname}
    <p class="cmb-profile-sub">এই ইউজারনেমে কোনো প্রোফাইল নেই। CampusMate BD অ্যাপ ডাউনলোড করে নিজের প্রোফাইল তৈরি করুন আর ক্যাম্পাসের বন্ধুদের সাথে যুক্ত হোন।</p>
    <div class="cmb-profile-actions">
      <a class="cmb-profile-btn cmb-profile-btn-download" href="/api/download">⬇️ অ্যাপ ডাউনলোড করুন</a>
      <button type="button" class="cmb-profile-btn cmb-profile-btn-open" data-cmb-close>ওয়েবসাইট দেখুন</button>
    </div>
  </div>
</div>`;
}

function replaceMeta(html, attr, name, value) {
  if (value == null || value === "") return html;
  const safeName = name.replace(/:/g, "\\:");
  const first = new RegExp("(<meta[^>]+" + attr + "=[\"']" + safeName + "[\"'][^>]*?content=[\"'])[^\"']*([\"'])", "i");
  if (first.test(html)) return html.replace(first, (m, p1, p2) => p1 + esc(value) + p2);
  const second = new RegExp("(<meta[^>]+content=[\"'][^\"']*[\"'][^>]*?" + attr + "=[\"']" + safeName + "[\"'])", "i");
  if (second.test(html)) {
    return html.replace(second, (m) => m.replace(/(content=[\"'])[^\"']*([\"'])/i, (mm, p1, p2) => p1 + esc(value) + p2));
  }
  const tag = `<meta ${attr}="${name}" content="${esc(value)}">`;
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, tag + "</head>") : tag + html;
}

function injectPopup(html, opts) {
  let out = String(html || "");
  const title = opts.title + " | CampusMate BD";
  out = /<title>[\s\S]*?<\/title>/i.test(out)
    ? out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${esc(title)}</title>`)
    : out.replace(/<\/head>/i, () => `<title>${esc(title)}</title></head>`);
  out = replaceMeta(out, "name", "description", opts.desc);
  out = replaceMeta(out, "property", "og:title", title);
  out = replaceMeta(out, "property", "og:description", opts.desc);
  out = replaceMeta(out, "property", "og:type", opts.ogType || "profile");
  out = replaceMeta(out, "property", "og:url", opts.url);
  if (opts.ogImage) out = replaceMeta(out, "property", "og:image", opts.ogImage);
  const canonical = `<link rel="canonical" href="${esc(opts.url)}">`;
  out = /<link[^>]+rel=[\"']canonical[\"'][^>]*>/i.test(out)
    ? out.replace(/<link[^>]+rel=[\"']canonical[\"'][^>]*>/i, () => canonical)
    : out.replace(/<\/head>/i, () => canonical + "</head>");
  out = /<\/head>/i.test(out)
    ? out.replace(/<\/head>/i, () => popupStyles() + "</head>")
    : popupStyles() + out;
  const block = opts.popup + popupScript(opts.username, opts.autoOpen);
  out = /<\/body>/i.test(out)
    ? out.replace(/<\/body>/i, () => block + "</body>")
    : out + block;
  return out;
}

function fallbackHomepage() {
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>CampusMate BD</title><link rel="icon" href="/favicon.ico"><link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet"><style>body{margin:0;font-family:"Hind Siliguri",system-ui,sans-serif;background:linear-gradient(160deg,#e8f5ee,#f4fbf7 55%,#fff);color:#142947;min-height:100vh}.wrap{max-width:760px;margin:0 auto;padding:70px 24px;text-align:center}.brand{font-size:22px;font-weight:700;color:#1e7a4b}.brand span{color:#0f2a1e}h1{font-size:42px;line-height:1.25;color:#0f2a1e}p{color:#637794;font-size:18px;line-height:1.7}.dl{display:inline-block;margin-top:24px;background:#1e7a4b;color:#fff;font-weight:700;font-size:19px;padding:16px 34px;border-radius:16px;text-decoration:none;box-shadow:0 12px 28px rgba(30,122,75,.35)}</style></head><body><main class="wrap"><div class="brand">CampusMate <span>BD</span></div><h1>ক্যাম্পাস জীবন, এখন আরও সুন্দর</h1><p>CampusMate BD অ্যাপ ডাউনলোড করে ক্যাম্পাসের বন্ধুদের সাথে যুক্ত হোন।</p><a class="dl" href="/api/download">⬇️ অ্যাপ ডাউনলোড করুন</a></main></body></html>`;
}

async function homepageHtml(req) {
  const host = String((req.headers && req.headers.host) || "").toLowerCase();
  const origin = /^[a-z0-9.-]+\.vercel\.app$/.test(host) ? "https://" + host : SITE_URL;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(origin + "/", {
      headers: { Accept: "text/html" },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (resp.ok) {
      const html = await resp.text();
      if (html && html.indexOf("<") !== -1) return html;
    }
  } catch (e) {
    console.error("homepage fetch error", e && e.message);
  }
  return fallbackHomepage();
}

module.exports = async function handler(req, res) {
  let username = "";
  try {
    const url = new URL(req.url, SITE_URL);
    username = (req.query && req.query.username) || url.searchParams.get("username") || "";
    if (!username) {
      const parts = url.pathname.split("/").filter(Boolean);
      username = parts.length ? decodeURIComponent(parts[parts.length - 1]) : "";
    }
  } catch (e) {}
  username = String(username).trim().replace(/^@/, "");

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  const profileUrl = SITE_URL + "/" + encodeURIComponent(username);
  const renderNotFound = async () => {
    const home = await homepageHtml(req);
    return res.status(404).send(injectPopup(home, {
      title: "ব্যবহারকারী পাওয়া যায়নি",
      desc: "CampusMate BD-তে এই ব্যবহারকারীকে পাওয়া যায়নি। অ্যাপ ডাউনলোড করে ক্যাম্পাসের বন্ধুদের সাথে যুক্ত হোন।",
      ogType: "website",
      url: profileUrl,
      popup: notFoundPopup(username),
      username: username,
      autoOpen: false,
    }));
  };

  if (!username || RESERVED.has(username.toLowerCase()) || !/^[A-Za-z0-9_.-]{1,50}$/.test(username)) {
    return renderNotFound();
  }

  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";
  let user = null;
  try {
    const resp = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_user_by_username", {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_username: username }),
    });
    if (resp.ok) {
      const data = await resp.json();
      user = Array.isArray(data) ? data[0] || null : data;
    } else {
      console.error("get_user_by_username failed", resp.status);
    }
  } catch (e) {
    console.error("get_user_by_username error", e && e.message);
  }

  if (!user) return renderNotFound();

  const name = user.name || username;
  const uname = user.username || username;
  const desc = name + " (@" + uname + ")" + (user.institution ? " — " + user.institution : "") + "। CampusMate BD অ্যাপে যুক্ত হোন।";
  const home = await homepageHtml(req);
  return res.status(200).send(injectPopup(home, {
    title: name + " (@" + uname + ")",
    desc: desc,
    ogType: "profile",
    ogImage: photoUrl(user.photo_url),
    url: SITE_URL + "/" + encodeURIComponent(uname),
    popup: profilePopup(user, username),
    username: uname,
    autoOpen: true,
  }));
};
