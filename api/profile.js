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

function encodeStoragePath(p) { const q = p.indexOf("?"); const path = q >= 0 ? p.slice(0, q) : p; const query = q >= 0 ? p.slice(q) : ""; return path.split("/").map((s) => { try { return encodeURIComponent(decodeURIComponent(s)); } catch (e) { return encodeURIComponent(s); } }).join("/") + query; } function photoUrl(...values) {
  const photo = values.find((v) => v != null && String(v).trim() !== ""); if (!photo) return "";
  const p = String(photo).trim().replace(/^["']+|["']+$/g, "");
  if (!p) return "";
  if (/^(data:image\/|blob:)/i.test(p)) return p; if (p.indexOf("//") === 0) return "https:" + p; if (/^https?:\/\//i.test(p)) return p.replace(/^http:\/\//i, "https://").replace("/storage/v1/object/public/avatars/", "/storage/v1/object/public/images/avatars/");
  let clean = p.replace(/^\.\//, "").replace(/^\/+/, ""); clean = clean.replace(/^object\/public\//, "storage/v1/object/public/").replace(/^public\//, "storage/v1/object/public/");
  if (clean.indexOf("storage/v1/") === 0) return SUPABASE_URL + "/" + encodeStoragePath(clean.replace("storage/v1/object/public/avatars/", "storage/v1/object/public/images/avatars/"));
  const path = clean.indexOf("images/") === 0 ? clean : clean.indexOf("/") >= 0 ? "images/" + clean : "images/avatars/" + clean; return SUPABASE_URL + "/storage/v1/object/public/" + encodeStoragePath(path);
}

function isNumericId(v) {
  return /^\d+$/.test(String(v == null ? "" : v).trim());
}

// Only a custom (non-numeric) username is ever displayed. A numeric id is
// used internally for the app deep link, but never shown in title/OG/popup.
function displayUsername(user, fallback) {
  const candidates = [user.custom_username, user.customUsername, user.handle, user.slug, user.username, fallback];
  for (const candidate of candidates) {
    const v = String(candidate == null ? "" : candidate).trim().replace(/^@/, "");
    if (v && !isNumericId(v) && /^[A-Za-z0-9_.-]{1,50}$/.test(v)) return v;
  }
  return "";
}

function openIdentifier(user, fallback) {
  return displayUsername(user, fallback) || String(user.username || fallback || "").trim();
}

// --- English institution names -------------------------------------------
// Prefer an English field from the profile data; otherwise map known
// Bengali college names to English and transliterate anything remaining,
// so the popup and OG description never show a Bengali college name.
const INSTITUTION_EN = {
  "আনন্দ মোহন কলেজ": "Ananda Mohan College",
  "সরকারি আনন্দ মোহন কলেজ": "Govt. Ananda Mohan College",
  "ঢাকা কলেজ": "Dhaka College",
  "ইডেন মহিলা কলেজ": "Eden Mohila College",
  "সরকারি তিতুমীর কলেজ": "Govt. Titumir College",
  "তিতুমীর কলেজ": "Titumir College",
  "বেগম বদরুন্নেসা সরকারি মহিলা কলেজ": "Begum Badrunnesa Govt. Girls' College",
  "কবি নজরুল সরকারি কলেজ": "Kabi Nazrul Govt. College",
  "সরকারি বাংলা কলেজ": "Govt. Bangla College",
  "রাজশাহী কলেজ": "Rajshahi College",
  "চট্টগ্রাম কলেজ": "Chattogram College",
  "সরকারি হাজী মুহাম্মদ মহসিন কলেজ": "Govt. Hazi Mohammad Mohsin College",
  "কুমিল্লা ভিক্টোরিয়া সরকারি কলেজ": "Cumilla Victoria Govt. College",
  "মুরারিচাঁদ কলেজ": "Murari Chand College",
  "সিলেট এমসি কলেজ": "Sylhet MC College",
  "সরকারি ব্রজমোহন কলেজ": "Govt. Brojomohun College",
  "সরকারি ব্রজলাল কলেজ": "Govt. Brajalal College",
  "কারমাইকেল কলেজ": "Carmichael College",
  "রংপুর কারমাইকেল কলেজ": "Carmichael College, Rangpur",
  "দিনাজপুর সরকারি কলেজ": "Dinajpur Govt. College",
  "নাসিরাবাদ কলেজ": "Nasirabad College",
  "মুমিনুন্নিসা সরকারি মহিলা কলেজ": "Muminunnisa Govt. Women's College",
  "আশেক মাহমুদ কলেজ": "Ashek Mahmud College",
  "সরকারি সা'দত কলেজ": "Govt. Saadat College",
  "নেত্রকোণা সরকারি কলেজ": "Netrokona Govt. College",
  "গুরুদয়াল সরকারি কলেজ": "Gurudayal Govt. College",
  "সরকারি রাজেন্দ্র কলেজ": "Govt. Rajendra College",
  "সরকারি মাইকেল মধুসূদন কলেজ": "Govt. Michael Madhusudan College",
  "কুষ্টিয়া সরকারি কলেজ": "Kushtia Govt. College",
  "সরকারি এডওয়ার্ড কলেজ": "Govt. Edward College",
  "সিরাজগঞ্জ সরকারি কলেজ": "Sirajganj Govt. College",
  "সরকারি আজিজুল হক কলেজ": "Govt. Azizul Haque College",
  "নবাব সিরাজ-উদ-দৌলা সরকারি কলেজ": "Nawab Siraj-Ud-Dowla Govt. College",
  "ভাওয়াল বদরে আলম সরকারি কলেজ": "Bhawal Badre Alam Govt. College",
  "সরকারি তোলারাম কলেজ": "Govt. Tolaram College",
  "সরকারি দেবেন্দ্র কলেজ": "Govt. Debendra College",
  "সরকারি হরগঙ্গা কলেজ": "Govt. Haraganga College",
  "সরকারি নাজিমুদ্দিন কলেজ": "Govt. Nazimuddin College",
  "বৃন্দাবন সরকারি কলেজ": "Brindaban Govt. College",
  "সরকারি সোহরাওয়ার্দী কলেজ": "Govt. Suhrawardy College",
  "সরকারি পিসি কলেজ": "Govt. P.C. College",
  "ঢাকা বিশ্ববিদ্যালয়": "University of Dhaka",
  "জাতীয় বিশ্ববিদ্যালয়": "National University",
  "রাজশাহী বিশ্ববিদ্যালয়": "University of Rajshahi",
  "চট্টগ্রাম বিশ্ববিদ্যালয়": "University of Chattogram",
  "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়": "Jahangirnagar University",
  "খুলনা বিশ্ববিদ্যালয়": "Khulna University",
  "বরিশাল বিশ্ববিদ্যালয়": "University of Barishal",
  "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়": "Shahjalal University of Science and Technology",
  "কুমিল্লা বিশ্ববিদ্যালয়": "Comilla University",
  "জগন্নাথ বিশ্ববিদ্যালয়": "Jagannath University",
  "ইসলামী বিশ্ববিদ্যালয়": "Islamic University",
  "বেগম রোকেয়া বিশ্ববিদ্যালয়": "Begum Rokeya University",
  "জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয়": "Jatiya Kabi Kazi Nazrul Islam University"
};

const WORD_EN = {
  "সরকারি": "Govt.", "বেসরকারি": "Private", "মহিলা": "Women's", "বালিকা": "Girls'",
  "কলেজ": "College", "বিশ্ববিদ্যালয়": "University", "স্কুল": "School", "বিদ্যালয়": "School",
  "মাদ্রাসা": "Madrasa", "ইনস্টিটিউট": "Institute", "পলিটেকনিক": "Polytechnic",
  "টেকনিক্যাল": "Technical", "ক্যাডেট": "Cadet", "মেডিকেল": "Medical",
  "ইঞ্জিনিয়ারিং": "Engineering", "বিজ্ঞান": "Science", "প্রযুক্তি": "Technology",
  "কৃষি": "Agricultural", "আইন": "Law", "শহীদ": "Shaheed", "স্মৃতি": "Memorial",
  "আদর্শ": "Ideal", "কেন্দ্রীয়": "Central", "জাতীয়": "National", "ইসলামিয়া": "Islamia",
  "ইসলামিক": "Islamic", "ইসলামী": "Islamic", "মুসলিম": "Muslim", "উচ্চ": "Higher",
  "মাধ্যমিক": "Secondary", "একাডেমি": "Academy", "ক্যাম্পাস": "Campus", "ও": "and",
  "অনার্স": "Honours", "ডিগ্রি": "Degree", "মাস্টার্স": "Masters", "এইচএসসি": "HSC",
  "এসএসসি": "SSC", "বিএ": "BA", "বিএসসি": "BSc", "বিবিএস": "BBS", "বিবিএ": "BBA",
  "ঢাকা": "Dhaka", "ময়মনসিংহ": "Mymensingh", "চট্টগ্রাম": "Chattogram", "রাজশাহী": "Rajshahi",
  "খুলনা": "Khulna", "বরিশাল": "Barishal", "সিলেট": "Sylhet", "রংপুর": "Rangpur",
  "কুমিল্লা": "Cumilla", "নারায়ণগঞ্জ": "Narayanganj", "গাজীপুর": "Gazipur", "টাঙ্গাইল": "Tangail",
  "জামালপুর": "Jamalpur", "শেরপুর": "Sherpur", "নেত্রকোণা": "Netrokona", "কিশোরগঞ্জ": "Kishoreganj",
  "ফরিদপুর": "Faridpur", "যশোর": "Jashore", "কুষ্টিয়া": "Kushtia", "পাবনা": "Pabna",
  "বগুড়া": "Bogura", "দিনাজপুর": "Dinajpur", "সিরাজগঞ্জ": "Sirajganj", "নোয়াখালী": "Noakhali",
  "ফেনী": "Feni", "কক্সবাজার": "Cox's Bazar", "হবিগঞ্জ": "Habiganj", "মৌলভীবাজার": "Moulvibazar",
  "সুনামগঞ্জ": "Sunamganj", "ব্রাহ্মণবাড়িয়া": "Brahmanbaria", "চাঁদপুর": "Chandpur",
  "লক্ষ্মীপুর": "Lakshmipur", "পটুয়াখালী": "Patuakhali", "ভোলা": "Bhola", "সাতক্ষীরা": "Satkhira",
  "বাগেরহাট": "Bagerhat", "নাটোর": "Natore", "নওগাঁ": "Naogaon", "জয়পুরহাট": "Joypurhat",
  "মানিকগঞ্জ": "Manikganj", "মুন্সীগঞ্জ": "Munshiganj", "নরসিংদী": "Narsingdi",
  "মাদারীপুর": "Madaripur", "গোপালগঞ্জ": "Gopalganj", "শরীয়তপুর": "Shariatpur",
  "রাজবাড়ী": "Rajbari", "ঝিনাইদহ": "Jhenaidah", "মাগুরা": "Magura", "নড়াইল": "Narail",
  "চুয়াডাঙ্গা": "Chuadanga", "মেহেরপুর": "Meherpur", "পিরোজপুর": "Pirojpur",
  "ঝালকাঠি": "Jhalokathi", "বরগুনা": "Barguna", "লালমনিরহাট": "Lalmonirhat",
  "কুড়িগ্রাম": "Kurigram", "গাইবান্ধা": "Gaibandha", "নীলফামারী": "Nilphamari",
  "ঠাকুরগাঁও": "Thakurgaon", "পঞ্চগড়": "Panchagarh", "চাঁপাইনবাবগঞ্জ": "Chapai Nawabganj",
  "খাগড়াছড়ি": "Khagrachhari", "রাঙ্গামাটি": "Rangamati", "বান্দরবান": "Bandarban",
  "আনন্দ": "Ananda", "মোহন": "Mohan", "মোহাম্মদ": "Mohammad", "মুহাম্মদ": "Muhammad",
  "আহমেদ": "Ahmed", "আহমদ": "Ahmad", "হোসেন": "Hossain", "হাসান": "Hasan",
  "রহমান": "Rahman", "ইসলাম": "Islam", "উদ্দিন": "Uddin", "আলী": "Ali", "খান": "Khan",
  "চৌধুরী": "Chowdhury", "সরকার": "Sarkar", "বেগম": "Begum", "শেখ": "Sheikh",
  "মিয়া": "Mia", "মোল্লা": "Mollah", "কাজী": "Kazi", "সৈয়দ": "Syed", "হক": "Haque",
  "আলম": "Alam", "কবির": "Kabir", "নজরুল": "Nazrul", "কবি": "Kabi", "রোকেয়া": "Rokeya",
  "বঙ্গবন্ধু": "Bangabandhu", "মুজিবুর": "Mujibur", "মুজিব": "Mujib", "জিয়া": "Zia",
  "ফজলুল": "Fazlul", "আবুল": "Abul", "আবদুল": "Abdul", "আব্দুল": "Abdul", "নুর": "Nur",
  "নূর": "Noor", "সালাম": "Salam", "কাদের": "Quader", "আজিজ": "Aziz", "আজিজুল": "Azizul",
  "মাহমুদ": "Mahmud", "মাহবুব": "Mahbub", "রফিক": "Rafiq", "শফিক": "Shafiq",
  "আনোয়ার": "Anwar", "করিম": "Karim", "রহিম": "Rahim", "সেলিম": "Selim", "হারুন": "Harun",
  "মামুন": "Mamun", "আরিফ": "Arif", "শরীফ": "Sharif", "হাবিব": "Habib",
  "জাহাঙ্গীর": "Jahangir", "সিরাজ": "Siraj", "কামাল": "Kamal", "জামাল": "Jamal",
  "শাহ": "Shah", "শাহজালাল": "Shahjalal", "নাসির": "Nasir", "ফারুক": "Faruk",
  "ওমর": "Omar", "ইউসুফ": "Yusuf", "ইব্রাহিম": "Ibrahim", "ইসমাইল": "Ismail",
  "জাকির": "Zakir", "জাহিদ": "Zahid", "সাঈদ": "Sayeed", "রাশেদ": "Rashed",
  "খালিদ": "Khalid", "তারেক": "Tarek", "ইমরান": "Imran", "ফাহিম": "Fahim",
  "নাঈম": "Naim", "রাকিব": "Rakib", "সজীব": "Sajib", "রাজীব": "Rajib",
  "আমিন": "Amin", "আমিনুল": "Aminul", "শহিদুল": "Shahidul", "ইকবাল": "Iqbal",
  "সাইফুল": "Saiful", "আশেক": "Ashek", "গুরুদয়াল": "Gurudayal", "কারমাইকেল": "Carmichael",
  "মাইকেল": "Michael", "মধুসূদন": "Madhusudan", "রাজেন্দ্র": "Rajendra", "দেবেন্দ্র": "Debendra",
  "হরগঙ্গা": "Haraganga", "তোলারাম": "Tolaram", "ভাওয়াল": "Bhawal", "বদরে": "Badre",
  "নাজিমুদ্দিন": "Nazimuddin", "সোহরাওয়ার্দী": "Suhrawardy", "বৃন্দাবন": "Brindaban",
  "ভিক্টোরিয়া": "Victoria", "ইডেন": "Eden", "তিতুমীর": "Titumir", "বদরুন্নেসা": "Badrunnesa",
  "মুমিনুন্নিসা": "Muminunnisa", "নাসিরাবাদ": "Nasirabad", "এমসি": "MC", "বিএম": "BM",
  "বিএল": "BL", "কেসি": "KC", "পিসি": "PC"
};

const BN_CONS = {"ক":"k","খ":"kh","গ":"g","ঘ":"gh","ঙ":"ng","চ":"ch","ছ":"chh","জ":"j","ঝ":"jh","ঞ":"n","ট":"t","ঠ":"th","ড":"d","ঢ":"dh","ণ":"n","ত":"t","থ":"th","দ":"d","ধ":"dh","ন":"n","প":"p","ফ":"f","ব":"b","ভ":"bh","ম":"m","য":"j","র":"r","ল":"l","শ":"sh","ষ":"sh","স":"s","হ":"h","ড়":"r","ঢ়":"rh","য়":"y","ৎ":"t"};
const BN_VOWEL = {"অ":"a","আ":"a","ই":"i","ঈ":"i","উ":"u","ঊ":"u","ঋ":"ri","এ":"e","ঐ":"oi","ও":"o","ঔ":"ou"};
const BN_SIGN = {"া":"a","ি":"i","ী":"i","ু":"u","ূ":"u","ৃ":"ri","ে":"e","ৈ":"oi","ো":"o","ৌ":"ou","ং":"ng","ঃ":"h","ঁ":"n"};
const BN_DIGIT = {"০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9"};

function hasBengali(v) {
  return /[\u0980-\u09FF]/.test(String(v || ""));
}

function transliterateWord(word) {
  const chars = Array.from(word);
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1] || "";
    if (BN_DIGIT[ch]) { out += BN_DIGIT[ch]; continue; }
    if (BN_VOWEL[ch]) { out += BN_VOWEL[ch]; continue; }
    if (BN_SIGN[ch]) { out += BN_SIGN[ch]; continue; }
    if (ch === "্") continue;
    if (BN_CONS[ch]) {
      if (next === "্") { out += BN_CONS[ch]; i++; }
      else if (BN_SIGN[next]) { out += BN_CONS[ch] + BN_SIGN[next]; i++; }
      else if (!next) { out += BN_CONS[ch]; }
      else { out += BN_CONS[ch] + "a"; }
      continue;
    }
    out += ch;
  }
  return out ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

function englishText(value) {
  const raw = String(value == null ? "" : value).trim().replace(/\s+/g, " ");
  if (!raw) return "";
  if (!hasBengali(raw)) return raw;
  if (INSTITUTION_EN[raw]) return INSTITUTION_EN[raw];
  return raw.split(" ").map((token) => {
    const match = token.match(/^([\(\[]?)(.*?)([\)\],।.]*)$/);
    const core = match ? match[2] : token;
    const suffix = match ? match[3].replace(/।/g, "") : "";
    if (!core) return token;
    if (!hasBengali(core)) return token;
    const mapped = WORD_EN[core] || core.split("-").map((part) => WORD_EN[part] || transliterateWord(part)).join("-");
    return (match ? match[1] : "") + mapped + suffix;
  }).join(" ");
}

function englishInstitution(user) {
  const englishFields = [user.institution_en, user.institution_english, user.college_en, user.college_english, user.institution_name_en, user.college_name_en, user.english_institution, user.english_college];
  for (const field of englishFields) {
    const v = String(field == null ? "" : field).trim();
    if (v && !hasBengali(v)) return v;
  }
  return englishText(user.institution || user.college || user.institution_name || user.college_name || "");
}

function popupStyles() {
  return `<style>
.cmb-profile-overlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px 16px;background:rgba(10,32,22,.58);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);overflow-y:auto;font-family:"Hind Siliguri",system-ui,-apple-system,"Segoe UI",sans-serif;animation:cmb-fade .3s ease both}
.cmb-profile-card{position:relative;width:100%;max-width:320px;background:#fff;border-radius:22px;padding:24px 20px 18px;text-align:center;box-shadow:0 24px 60px rgba(6,30,18,.38);animation:cmb-pop .38s cubic-bezier(.2,1.4,.4,1) both;overflow:hidden}
.cmb-profile-card:before{content:"";position:absolute;top:0;left:0;right:0;height:6px;background:linear-gradient(90deg,#1e7a4b,#34c47c 55%,#f5b53f)}
.cmb-profile-close{position:absolute;top:10px;right:10px;width:30px;height:30px;border:none;border-radius:50%;background:#eef6f1;color:#42604f;font-size:14px;line-height:1;cursor:pointer}
.cmb-profile-close:hover{background:#e0efe6}
.cmb-profile-badge{display:inline-block;background:#e8f5ee;color:#1e7a4b;font-weight:700;font-size:12px;padding:4px 11px;border-radius:999px;margin-bottom:14px}
.cmb-profile-avatar{width:76px;height:76px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 10px;border:3px solid #e8f5ee;box-shadow:0 8px 20px rgba(30,122,75,.26);background:#e8f5ee}
.cmb-profile-initial{width:76px;height:76px;border-radius:50%;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#1e7a4b,#14532d);color:#fff;font-size:32px;font-weight:700;border:3px solid #e8f5ee;box-shadow:0 8px 20px rgba(30,122,75,.26)}
.cmb-profile-name{margin:0;font-size:21px;line-height:1.25;color:#0f2a1e;font-weight:700;word-break:break-word}
.cmb-profile-username{color:#1e7a4b;font-weight:700;font-size:14.5px;margin-top:2px;word-break:break-all}
.cmb-profile-inst{color:#4c6a5a;font-size:14px;margin-top:8px;line-height:1.45}
.cmb-profile-course{color:#637794;font-size:13.5px;margin-top:1px;line-height:1.45}
.cmb-profile-actions{margin-top:14px}
.cmb-profile-btn{display:block;width:100%;box-sizing:border-box;padding:8px 14px;border-radius:11px;font-size:15.5px;font-weight:700;text-decoration:none;text-align:center;cursor:pointer;font-family:inherit}
.cmb-profile-btn-open{background:linear-gradient(135deg,#23935a,#1e7a4b 55%,#166534);color:#fff;border:none;box-shadow:0 10px 22px rgba(30,122,75,.35)}
.cmb-profile-btn-open:hover{filter:brightness(1.06)}
@keyframes cmb-fade{from{opacity:0}to{opacity:1}}
@keyframes cmb-pop{from{opacity:0;transform:translateY(22px) scale(.96)}to{opacity:1;transform:none}}
@media (max-width:480px){.cmb-profile-card{padding:22px 18px 18px;border-radius:20px}.cmb-profile-avatar,.cmb-profile-initial{width:72px;height:72px}.cmb-profile-name{font-size:20px}}
</style>`;
}

function popupScript(identifier, autoOpen) {
  const config = JSON.stringify({
    username: identifier || "",
    autoOpen: !!autoOpen,
    profileUrl: SITE_URL + "/" + encodeURIComponent(identifier || ""),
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
function showHint(){}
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
  const name = user.name || displayUsername(user, username) || "CampusMate BD";
  const display = displayUsername(user, username);
  const openId = openIdentifier(user, username);
  const img = photoUrl(user.photo_url, user.avatar_url, user.avatar, user.photo, user.profile_photo_url, user.image_url);
  const initial = esc(String(name).trim().charAt(0).toUpperCase() || "?"); const avatar = img
    ? "<img class=\"cmb-profile-avatar\" src=\"" + esc(img) + "\" alt=\"" + esc(name) + "\" onerror=\"this.onerror=null;this.style.display='none';var f=this.nextElementSibling;if(f)f.style.display='flex';\"><div class=\"cmb-profile-initial\" style=\"display:none\" aria-hidden=\"true\">" + initial + "</div>"
    : "<div class=\"cmb-profile-initial\">" + initial + "</div>";
  const unameLine = display ? `<div class="cmb-profile-username">@${esc(display)}</div>` : "";
  const institution = englishInstitution(user);
  const inst = institution ? `<p class="cmb-profile-inst">${esc(institution)}</p>` : "";
  const courseText = englishText(user.course || "");
  const course = courseText ? `<p class="cmb-profile-course">${esc(courseText)}</p>` : "";
  return `<div class="cmb-profile-overlay" id="cmb-profile-overlay">
  <div class="cmb-profile-card" role="dialog" aria-modal="true" aria-label="${esc(name)}">
    <button type="button" class="cmb-profile-close" data-cmb-close aria-label="Close">✕</button>
    <span class="cmb-profile-badge">CampusMate BD Profile</span>
    ${avatar}
    <h1 class="cmb-profile-name">${esc(name)}</h1>
    ${unameLine}
    ${inst}${course}
    <div class="cmb-profile-actions">
      <a class="cmb-profile-btn cmb-profile-btn-open" href="campusmatebd://u/${encodeURIComponent(openId)}">Open App</a>           <a href="/api/download" download style="display:block;margin-top:8px;color:#d92d20;font-size:11px;font-weight:600;line-height:1.3;text-decoration:underline;text-underline-offset:2px">App not installed? Download and login first.</a>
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

function removeMeta(html, attr, name) {
  const safeName = name.replace(/:/g, "\\:");
  const re = new RegExp("<meta[^>]+" + attr + "=[\"']" + safeName + "[\"'][^>]*>", "i");
  return html.replace(re, "");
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
  out = replaceMeta(out, "property", "og:image", opts.ogImage);
  out = replaceMeta(out, "property", "og:image:secure_url", opts.ogImage);
  out = replaceMeta(out, "property", "og:image:alt", title);
  out = removeMeta(out, "property", "og:image:width");
  out = removeMeta(out, "property", "og:image:height");
  out = replaceMeta(out, "name", "twitter:card", "summary_large_image");
  out = replaceMeta(out, "name", "twitter:title", title);
  out = replaceMeta(out, "name", "twitter:description", opts.desc);
  out = replaceMeta(out, "name", "twitter:image", opts.ogImage);
  out = replaceMeta(out, "name", "twitter:image:alt", title);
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

  const renderNotFound = async () => {
    const home = await homepageHtml(req);
    return res.status(404).send(home);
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

  const display = displayUsername(user, username);
  const openId = openIdentifier(user, username);
  const name = user.name || display || "CampusMate BD";
  const title = display ? name + " (@" + display + ")" : name;
  const institution = englishInstitution(user);
  const courseText = englishText(user.course || "");
  const desc = institution
    ? institution + (courseText ? " • " + courseText : "")
    : name + "'s profile on CampusMate BD";
  const ogImage = photoUrl(user.photo_url, user.avatar_url, user.avatar, user.photo, user.profile_photo_url, user.image_url) || SITE_URL + "/logo.png";
  const canonicalUrl = SITE_URL + "/" + encodeURIComponent(display || openId);
  const home = await homepageHtml(req);
  return res.status(200).send(injectPopup(home, {
    title: title,
    desc: desc,
    ogType: "profile",
    ogImage: ogImage,
    url: canonicalUrl,
    popup: profilePopup(user, username),
    username: openId,
    autoOpen: true,
  }));
};
