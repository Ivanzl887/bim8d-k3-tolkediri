/* ============================================================================
 * PORTAL WEBSITE BIM 8D K3: APLIKASI UTAMA (app.js)
 * Fitur:
 *  - Embed Dashboard Power BI Publish to Web (desktop dan mobile)
 *  - Info Lapangan Live (Cuaca Open-Meteo API + Grafik Angin per Jam JSA 8 m/s)
 *  - Mode Publik (Hanya Lihat) vs Mode Edit HSE (Terproteksi Password)
 *  - Sinkronisasi Cloud Real-Time via Google Sheets + Apps Script
 *    dengan fallback otomatis Mode Lokal Browser
 * ============================================================================ */

const JOBS = [
  { kode: "BP",   nama: "Bored Pile",           doc: "JSA-0003 Rev. 00", hse: "M. Chotib Ridwan (HSE)" },
  { kode: "PCPH", nama: "Pile Cap - Pier Head", doc: "JSA-0001 Rev. 02", hse: "M. Chotib Ridwan (HSE)" },
  { kode: "GD",   nama: "Erection Girder",      doc: "WMS-0005 Rev. 04", hse: "Hana Fatma (HSE)" },
  { kode: "DF",   nama: "Diafragma",            doc: "JSA-0004 Rev. 01", hse: "M. Chotib Ridwan (HSE)" },
  { kode: "SL",   nama: "Slab Lantai",          doc: "JSA-0002 Rev. 00", hse: "M. Chotib Ridwan (HSE)" }
];

const DEFAULT_KONDISI = [
  { id:"K-01", kode:"BP",   kel:"Lalu lintas", item:"Titik dekat jalan aktif dijaga Flagman (BP-01)", status:"Lancar" },
  { id:"K-02", kode:"BP",   kel:"Lalu lintas", item:"Pagar pelindung kendaraan & terpal bak truk terpasang", status:"Ya" },
  { id:"K-03", kode:"BP",   kel:"Lalu lintas", item:"Muatan material tidak ODOL & drop alat di lokasi aman", status:"Lancar" },
  { id:"K-04", kode:"BP",   kel:"Area kerja",  item:"Commisioning rig bor & SIO operator aktif (BP-03)", status:"Ya" },
  { id:"K-05", kode:"BP",   kel:"Area kerja",  item:"Pengendalian debu & cairan bentonite tidak tumpah", status:"Ya" },
  { id:"K-06", kode:"BP",   kel:"Area kerja",  item:"Barikade, rambu K3 & proteksi galian terpasang", status:"Ya" },
  { id:"K-07", kode:"BP",   kel:"Area kerja",  item:"Isolasi kabel diperiksa & jalur kabel memakai hanger", status:"Ya" },
  { id:"K-08", kode:"PCPH", kel:"Lalu lintas", item:"Titik dekat jalan aktif & pekerjaan dijaga Flagman", status:"Lancar" },
  { id:"K-09", kode:"PCPH", kel:"Lalu lintas", item:"Jalur truk mixer terpisah dari mobilisasi pekerja", status:"Lancar" },
  { id:"K-10", kode:"PCPH", kel:"Lalu lintas", item:"Area transfer material steril & terbarikade", status:"Lancar" },
  { id:"K-11", kode:"PCPH", kel:"Area kerja",  item:"Life line, safety net & full body harness double lanyard", status:"Ya" },
  { id:"K-12", kode:"PCPH", kel:"Area kerja",  item:"Checklist area ketinggian & proteksi benda tajam dicek", status:"Ya" },
  { id:"K-13", kode:"PCPH", kel:"Area kerja",  item:"Eye wash air bersih mengalir tersedia saat pengecoran", status:"Ya" },
  { id:"K-14", kode:"PCPH", kel:"Area kerja",  item:"Tatakan cor anti-tumpahan & water tank truck standby", status:"Ya" },
  { id:"K-15", kode:"GD",   kel:"Lalu lintas", item:"Koordinasi Dishub, Kepolisian & Flagman Jl. Suparjan", status:"Lancar" },
  { id:"K-16", kode:"GD",   kel:"Lalu lintas", item:"Jalur mobilisasi multiaxle dari stockyard bebas hambatan", status:"Lancar" },
  { id:"K-17", kode:"GD",   kel:"Lalu lintas", item:"Pengalihan arus & jalur alternatif terkendali (GD-04)", status:"Terkendali" },
  { id:"K-18", kode:"GD",   kel:"Area kerja",  item:"Lifting plan, SIO operator & SILO alat berat valid", status:"Ya" },
  { id:"K-19", kode:"GD",   kel:"Area kerja",  item:"Sling & lifting gear SF minimal 5 lulus P2H (GD-05)", status:"Ya" },
  { id:"K-20", kode:"GD",   kel:"Area kerja",  item:"Restricted area, rambu K3 & radius swing crane steril", status:"Ya" },
  { id:"K-21", kode:"GD",   kel:"Area kerja",  item:"Anemometer pierhead (maks 8 m/s) & penerangan >= 100 lux", status:"Ya" },
  { id:"K-22", kode:"DF",   kel:"Lalu lintas", item:"Titik dekat jalan aktif dijaga Flagman (DF-01)", status:"Lancar" },
  { id:"K-23", kode:"DF",   kel:"Lalu lintas", item:"Jalur truk mixer terpisah dari mobilisasi pekerja (DF-04)", status:"Lancar" },
  { id:"K-24", kode:"DF",   kel:"Lalu lintas", item:"Pengisian material tidak ODOL & bak truk berterpal", status:"Lancar" },
  { id:"K-25", kode:"DF",   kel:"Area kerja",  item:"Penyalur petir radius 150 m & pantauan kecepatan angin", status:"Ya" },
  { id:"K-26", kode:"DF",   kel:"Area kerja",  item:"Life line, safety net & full body harness double lanyard", status:"Ya" },
  { id:"K-27", kode:"DF",   kel:"Area kerja",  item:"Eye wash darurat & tatakan cor anti-tumpahan siap", status:"Ya" },
  { id:"K-28", kode:"DF",   kel:"Area kerja",  item:"Checklist area ketinggian & housekeeping area diafragma", status:"Ya" },
  { id:"K-29", kode:"SL",   kel:"Lalu lintas", item:"Titik dekat jalan aktif dijaga Flagman (SL-01)", status:"Lancar" },
  { id:"K-30", kode:"SL",   kel:"Lalu lintas", item:"Jalur truk mixer & mobilisasi material tertib & terbarikade", status:"Lancar" },
  { id:"K-31", kode:"SL",   kel:"Lalu lintas", item:"Pagar pelindung kendaraan & terpal bak truk terpasang", status:"Lancar" },
  { id:"K-32", kode:"SL",   kel:"Area kerja",  item:"Penyalur petir radius 150 m & pantauan kecepatan angin", status:"Ya" },
  { id:"K-33", kode:"SL",   kel:"Area kerja",  item:"Pemasangan steel deck, life line & safety net terverifikasi", status:"Ya" },
  { id:"K-34", kode:"SL",   kel:"Area kerja",  item:"Full body harness double lanyard & APD pengecoran lengkap", status:"Ya" },
  { id:"K-35", kode:"SL",   kel:"Area kerja",  item:"Eye wash darurat, tatakan cor & housekeeping tepi slab", status:"Ya" }
];

const DEFAULT_CATATAN = [
  { id:"C-01", kode:"BP",   jam:"07:30", pelapor:"M. Chotib Ridwan (HSE)",   catatan:"TBM & orientasi medan awal sebelum pengeboran Wash Drilling (JSA-0003 Rev. 00)" },
  { id:"C-02", kode:"BP",   jam:"08:30", pelapor:"Construction Manager",     catatan:"Commisioning rig bor, verifikasi SIO operator & pengendalian cairan bentonite" },
  { id:"C-03", kode:"BP",   jam:"10:00", pelapor:"HSE & Supervisor",         catatan:"Flagman aktif di tepi jalan, jalur kabel memakai hanger & housekeeping galian terjaga" },
  { id:"C-04", kode:"PCPH", jam:"07:30", pelapor:"M. Chotib Ridwan (HSE)",   catatan:"TBM & pengecekan APD kerja ketinggian (full body harness double lanyard) JSA-0001 Rev. 02" },
  { id:"C-05", kode:"PCPH", jam:"09:00", pelapor:"Construction Manager",     catatan:"Checklist area ketinggian, instalasi life line, safety net & barikade transfer material" },
  { id:"C-06", kode:"PCPH", jam:"10:30", pelapor:"HSE & Supervisor",         catatan:"Eye wash air bersih mengalir, tatakan cor & water tank truck siap sebelum pengecoran" },
  { id:"C-07", kode:"GD",   jam:"07:30", pelapor:"Hana Fatma (HSE)",         catatan:"TBM & penyampaian Work Method Statement Erection Girder P3-P4 Jl. Suparjan (WMS-0005 Rev. 04)" },
  { id:"C-08", kode:"GD",   jam:"09:15", pelapor:"Tim Erector & Konstruksi", catatan:"Commissioning & P2H crane, multiaxle, sling dan lifting gear SF minimal 5 selesai" },
  { id:"C-09", kode:"GD",   jam:"10:00", pelapor:"Hana Fatma (HSE)",         catatan:"Pantauan angin via Open-Meteo & anemometer pierhead <= 8 m/s, pencahayaan >= 100 lux, izin angkat aktif" },
  { id:"C-10", kode:"DF",   jam:"07:30", pelapor:"M. Chotib Ridwan (HSE)",   catatan:"TBM bahaya angin kencang, petir & kerja ketinggian diafragma (JSA-0004 Rev. 01)" },
  { id:"C-11", kode:"DF",   jam:"09:00", pelapor:"Construction Manager",     catatan:"Pemeriksaan bekisting, pembesian, penyalur petir radius 150 m & instalasi safety net" },
  { id:"C-12", kode:"DF",   jam:"10:30", pelapor:"HSE & Supervisor",         catatan:"Tatakan cor anti-tumpahan, eye wash darurat & jalur truk mixer terpisah siap digunakan" },
  { id:"C-13", kode:"SL",   jam:"07:30", pelapor:"M. Chotib Ridwan (HSE)",   catatan:"TBM persiapan pemasangan steel deck & bar bending slab lantai (JSA-0002 Rev. 00)" },
  { id:"C-14", kode:"SL",   jam:"09:00", pelapor:"Construction Manager",     catatan:"Inspeksi life line, safety net, penyalur petir radius 150 m & pantauan kecepatan angin" },
  { id:"C-15", kode:"SL",   jam:"10:30", pelapor:"HSE & Supervisor",         catatan:"Verifikasi metode pengecoran, grooving, curing compound & barikade tepi jembatan" }
];

const GUIDE_TOC = [
  { page: 1,  bab: "Sampul",     judul: "Ringkasan Portal v25b & Akses Cepat" },
  { page: 2,  bab: "Daftar Isi", judul: "Peta Modul & Jalur Cepat Peran Pengguna" },
  { page: 3,  bab: "Bab 1",      judul: "Arsitektur Integrasi BIM 8D & Cakupan 5 JSA" },
  { page: 4,  bab: "Bab 2.1",    judul: "Antarmuka Portal Desktop & Hak Akses" },
  { page: 5,  bab: "Bab 2.2",    judul: "Mode Tampilan Mobile, Desktop & Bantuan (?)" },
  { page: 6,  bab: "Bab 3.1",    judul: "Halaman 1: Ringkasan K3 & Kontrol 3D Viewer" },
  { page: 7,  bab: "Bab 3.2",    judul: "Halaman 2: Model 8D (Cross-Filter per Elemen & JSA)" },
  { page: 8,  bab: "Bab 3.3",    judul: "Halaman 3: Simulasi 4D (Progres M1-M12 & Risiko TBM)" },
  { page: 9,  bab: "Bab 3.4",    judul: "Halaman 4: Validasi Kesesuaian 3 Tahap (100%)" },
  { page: 10, bab: "Bab 4.1",    judul: "Cuaca Aktual, Prakiraan 24 Jam & Ambang SWA 8,0 m/s" },
  { page: 11, bab: "Bab 4.2",    judul: "Filter Pekerjaan, 35 Checklist, Catatan & Offline" },
  { page: 12, bab: "Bab 5.1",    judul: "Login Mode Edit HSE & Verifikasi Keamanan Server" },
  { page: 13, bab: "Bab 5.2",    judul: "Edit Checklist, Catatan Harian & Ekspor CSV" },
  { page: 14, bab: "Bab 6",      judul: "Administrator: 3 Tautan config.js, Sheets & Password" },
  { page: 15, bab: "Bab 7.1",    judul: "Troubleshooting (9 Kendala) & Skenario Demo 5 Menit" },
  { page: 16, bab: "Bab 7.2",    judul: "SOP Harian HSE, Kuis Pemahaman & Checklist PDF" },
  { page: 17, bab: "Bab 7.3",    judul: "Kunci Jawaban Kuis, Glosarium & QR Akses Cepat" }
];

// Ikon SVG fungsional (status kunci & sinkronisasi) agar konsisten lintas perangkat mobile
const ICONS = {
  lock: `<svg class="ui-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>`,
  unlock: `<svg class="ui-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.7-1.2"/></svg>`,
  cloud: `<svg class="ui-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12h7.3a2.7 2.7 0 0 0 .4-5.4A3.8 3.8 0 0 0 4.9 6 2.8 2.8 0 0 0 4.5 12Z"/></svg>`,
  warn: `<svg class="ui-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5 14 13H2L8 2.5Z"/><path d="M8 6.5v3"/><circle cx="8" cy="11.2" r="0.6" fill="currentColor" stroke="none"/></svg>`,
  local: `<svg class="ui-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M5 3v3.5h6V3"/><path d="M5.5 13v-3.5h5V13"/></svg>`
};

// ==================== STATE ====================
const CFG = window.BIM8D_CONFIG || {};
let state = {
  activeTab: "dashboard",
  activeJob: "ALL",
  isUnlocked: false,
  sessionPassword: "",
  kondisi: [],
  catatan: [],
  keputusan: { ALL: "Otomatis", BP: "Otomatis", PCPH: "Otomatis", GD: "Otomatis", DF: "Otomatis", SL: "Otomatis" },
  weather: { loading: true, current: null, hourly: [], forecast: [] },
  cloudSynced: false,
  busy: false
};

// ==================== HELPERS ====================
const mobileScreen = matchMedia("(max-width: 600px)");
const modePicker = document.getElementById("displayMode");
let reportPreview = {};
let embedLoadTimer = null;

function getPbiUrl(mode) {
  if (reportPreview[mode]) return reportPreview[mode];
  if (mode === "mobile") {
    return (CFG.POWERBI_MOBILE_EMBED_URL || localStorage.getItem("bim8d_pbi_mobile_url") || "").trim();
  }
  return (CFG.POWERBI_EMBED_URL || localStorage.getItem("bim8d_pbi_url") || "").trim();
}

function applyDisplayMode() {
  const automatic = mobileScreen.matches ? "mobile" : "desktop";
  const mode = modePicker.value === "auto" ? automatic : modePicker.value;
  document.body.dataset.mode = mode;
  modePicker.title = "Tampilan " + (mode === "mobile" ? "Mobile" : "Desktop");
  renderEmbed();
}

function getGasUrl() {
  const fromCfg = (CFG.APPS_SCRIPT_URL || "").trim();
  const fromLocal = (localStorage.getItem("bim8d_gas_url") || "").trim();
  return fromCfg || fromLocal;
}

function isValidHttpsUrl(u) {
  try {
    const parsed = new URL(u);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isSafeResourceUrl(u) {
  const raw = String(u || "").trim();
  if (!raw) return false;
  if (/^https:\/\//i.test(raw)) return isValidHttpsUrl(raw);
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) || raw.startsWith("//") || raw.includes("..")) {
    return false;
  }
  try {
    const resolved = new URL(raw, window.location.href);
    return ["https:", "http:", "file:"].includes(resolved.protocol);
  } catch {
    return false;
  }
}

function getGuidePdfUrl() {
  const url = String(CFG.GUIDE_PDF_URL || "").trim();
  return isSafeResourceUrl(url) ? url : "";
}

function getGuidePdfFilename(url) {
  const configured = String(CFG.GUIDE_PDF_FILENAME || "").trim();
  if (configured) return configured;
  const clean = String(url || "").split("?")[0].split("#")[0];
  const last = clean.split("/").pop();
  return last && last.toLowerCase().endsWith(".pdf") ? last : "Panduan_Website_BIM8D_K3.pdf";
}

function escHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jobName(kode) {
  const j = JOBS.find(x => x.kode === kode);
  return j ? j.nama : kode;
}

function statusClass(s) {
  if (["Lancar", "Terkendali", "Aman", "Ya"].includes(s)) return "ok";
  if (["Padat", "Perlu dicek"].includes(s)) return "warn";
  return "stop";
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateId(val) {
  const s = String(val || "").trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return s || formatDateId(todayIso());
  const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const bln = bulan[parseInt(m[2], 10) - 1] || m[2];
  return `${m[3]} ${bln} ${m[1]}`;
}

let toastTimer = null;
function showToast(msg, type = "ok") {
  const el = document.getElementById("toast");
  (document.querySelector("dialog[open]") || document.body).append(el);
  el.textContent = msg;
  el.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = "toast"; }, 3400);
}

// Pure-JS SHA-256 (FIPS 180-4) untuk fallback verifikasi lokal tanpa crypto.subtle
function sha256Hex(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = "";
  const words = [];
  const utf8 = unescape(encodeURIComponent(ascii));
  const bitLen = utf8.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  let str = utf8 + "\x80";
  while ((str.length % 64) - 56) str += "\x00";
  for (let i = 0; i < str.length; i++) {
    const j = str.charCodeAt(i);
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = (bitLen / maxWord) | 0;
  words[words.length] = bitLen | 0;
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7]
        + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
        + ((e & hash[5]) ^ ((~e) & hash[6]))
        + k[i]
        + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
        + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

// ==================== STORAGE & CLOUD SYNC ====================
function loadLocalState() {
  try {
    const k = JSON.parse(localStorage.getItem("bim8d_portal_kondisi") || "null");
    const c = JSON.parse(localStorage.getItem("bim8d_portal_catatan") || "null");
    const p = JSON.parse(localStorage.getItem("bim8d_portal_keputusan") || "null");
    state.kondisi = Array.isArray(k) && k.length ? k : JSON.parse(JSON.stringify(DEFAULT_KONDISI));
    state.catatan = Array.isArray(c) && c.length ? c : JSON.parse(JSON.stringify(DEFAULT_CATATAN));
    if (p && typeof p === "object") state.keputusan = Object.assign(state.keputusan, p);
  } catch {
    state.kondisi = JSON.parse(JSON.stringify(DEFAULT_KONDISI));
    state.catatan = JSON.parse(JSON.stringify(DEFAULT_CATATAN));
  }
}

function saveLocalState() {
  localStorage.setItem("bim8d_portal_kondisi", JSON.stringify(state.kondisi));
  localStorage.setItem("bim8d_portal_catatan", JSON.stringify(state.catatan));
  localStorage.setItem("bim8d_portal_keputusan", JSON.stringify(state.keputusan));
}

async function fetchCloudData(silent = false) {
  const gasUrl = getGasUrl();
  if (!gasUrl || !isValidHttpsUrl(gasUrl)) {
    state.cloudSynced = false;
    updateSyncBadge();
    return false;
  }
  try {
    const res = await fetch(gasUrl + (gasUrl.includes("?") ? "&" : "?") + "t=" + Date.now(), {
      method: "GET",
      redirect: "follow"
    });
    const data = await res.json();
    if (data && data.ok) {
      state.kondisi = data.kondisi || [];
      state.catatan = data.catatan || [];
      state.keputusan = Object.assign({ ALL: "Otomatis" }, data.keputusan || {});
      state.cloudSynced = true;
      saveLocalState();
      updateSyncBadge();
      renderLapangan();
      if (!silent) showToast("Data terbaru dimuat dari Google Sheets.", "ok");
      return true;
    }
    throw new Error(data.error || "Respons server tidak valid");
  } catch {
    state.cloudSynced = false;
    updateSyncBadge();
    if (!silent) showToast("Gagal memuat Google Sheets, memakai data lokal.", "err");
    return false;
  }
}

async function postCloudAction(payload) {
  const gasUrl = getGasUrl();
  if (!gasUrl || !isValidHttpsUrl(gasUrl)) {
    return { localOnly: true };
  }
  state.busy = true;
  try {
    const res = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ password: state.sessionPassword, tanggal: todayIso() }, payload)),
      redirect: "follow"
    });
    const data = await res.json();
    if (data && data.unauthorized) {
      logoutHSE(true);
      showToast("Sesi password ditolak server. Silakan login ulang.", "err");
      return { ok: false, unauthorized: true };
    }
    if (!data || !data.ok) {
      showToast(data && data.error ? data.error : "Gagal menyimpan ke Google Sheets.", "err");
      return { ok: false };
    }
    state.kondisi = data.kondisi || state.kondisi;
    state.catatan = data.catatan || state.catatan;
    state.keputusan = Object.assign(state.keputusan, data.keputusan || {});
    state.cloudSynced = true;
    saveLocalState();
    updateSyncBadge();
    renderLapangan();
    if (data.message) showToast(data.message, "ok");
    return { ok: true, data };
  } catch {
    showToast("Koneksi ke Google Sheets terputus. Coba lagi.", "err");
    return { ok: false };
  } finally {
    state.busy = false;
  }
}

function updateSyncBadge() {
  renderKeputusanCard();
  const badge = document.getElementById("syncBadge");
  const adminNote = document.getElementById("adminSyncNote");
  const gasUrl = getGasUrl();
  if (gasUrl && state.cloudSynced) {
    badge.className = "sync-pill cloud";
    badge.innerHTML = `${ICONS.cloud}<span>Tersinkron Google Sheets</span>`;
    if (adminNote) adminNote.textContent = "Terhubung Google Sheets. Setiap perubahan langsung tampil ke semua perangkat.";
  } else if (gasUrl) {
    badge.className = "sync-pill local";
    badge.innerHTML = `${ICONS.warn}<span>Cloud Belum Terjangkau</span>`;
    if (adminNote) adminNote.textContent = "URL Apps Script terisi tetapi belum terhubung. Periksa izin Deploy (Anyone).";
  } else {
    badge.className = "sync-pill local";
    badge.innerHTML = `${ICONS.local}<span>Mode Demo Lokal</span>`;
    if (adminNote) adminNote.textContent = "Mode Demo Lokal (browser). Isi APPS_SCRIPT_URL di config.js agar sinkron lintas perangkat.";
  }
}

// ==================== WEATHER API (OPEN-METEO) ====================
function wmoText(code) {
  if (code === 0) return "Cerah";
  if (code === 1) return "Cerah sebagian";
  if (code === 2) return "Cerah berawan";
  if (code === 3) return "Berawan";
  if (code === 45 || code === 48) return "Berkabut";
  if ([51, 53, 55, 56, 57].includes(code)) return "Gerimis";
  if (code === 61 || code === 80) return "Hujan ringan";
  if (code === 63 || code === 81) return "Hujan sedang";
  if (code === 65 || code === 82) return "Hujan lebat";
  if ([66, 67].includes(code)) return "Hujan beku";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Salju";
  if ([95, 96, 99].includes(code)) return "Badai petir";
  return "-";
}

const HOUR = 3600000;
const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=-7.755&longitude=111.947&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability,precipitation,wind_speed_10m&wind_speed_unit=ms&timezone=Asia%2FJakarta&forecast_days=2";
const dayFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
const byId = id => document.getElementById(id);
let forecastPage = 0;
let windIndex = 0;
let weatherRequest;
let weatherTimer;

function measurement(value, unit, decimals = 0) {
  return Number.isFinite(value) ? value.toFixed(decimals).replace(".", ",") + unit : "-";
}

// Open-Meteo mengirim waktu lokal WIB tanpa akhiran zona waktu.
function readWeather(data, now) {
  const c = data.current;
  const currentTime = Date.parse(c?.time + "+07:00");
  const age = now - currentTime;
  const valid = c && age >= -60000 && age < HOUR / 2 &&
    [c.temperature_2m, c.relative_humidity_2m, c.wind_speed_10m, c.precipitation, c.weather_code].every(Number.isFinite) &&
    c.wind_speed_10m >= 0 && c.precipitation >= 0 && c.relative_humidity_2m >= 0 &&
    c.relative_humidity_2m <= 100 && wmoText(c.weather_code) !== "-";
  const h = data.hourly || {};
  const rows = new Map();
  for (const [i, iso] of (h.time || []).entries()) {
    const time = Date.parse(iso + "+07:00");
    if (!Number.isFinite(time)) continue;
    rows.set(time, {
      time, jam: iso.slice(11, 16), angin: h.wind_speed_10m?.[i],
      suhu: h.temperature_2m?.[i], cuaca: wmoText(h.weather_code?.[i]),
      peluang: h.precipitation_probability?.[i], hujan: h.precipitation?.[i]
    });
  }

  const hour = Math.floor(now / HOUR) * HOUR;
  const midnight = Math.floor((now + 7 * HOUR) / (24 * HOUR)) * 24 * HOUR - 7 * HOUR;
  const daytime = Array.from({length: 13}, (_, i) => rows.get(midnight + (6 + i) * HOUR));
  const forecast = Array.from({length: 24}, (_, i) => rows.get(hour + (i + 1) * HOUR));
  return {
    current: valid ? c : null,
    hourly: daytime.every(p => Number.isFinite(p?.angin) && p.angin >= 0) ? daytime : [],
    forecast: forecast.every(Boolean) ? forecast : [],
    fetched: now
  };
}

function clearWeather() {
  state.weather = { current: null, hourly: [], forecast: [] };
  renderWeather();
}

async function fetchWeather() {
  clearTimeout(weatherTimer);
  weatherRequest?.abort();
  if (!navigator.onLine) {
    weatherRequest = null;
    clearWeather();
    return;
  }
  const request = new AbortController();
  weatherRequest = request;
  const timeout = setTimeout(() => request.abort(), 15000);
  state.weather = { loading: true, current: null, hourly: [], forecast: [] };
  renderWeather();
  try {
    const response = await fetch(weatherUrl, { signal: request.signal, cache: "no-store" });
    if (!response.ok) throw new Error("Open-Meteo " + response.status);
    const data = await response.json();
    if (request !== weatherRequest) return;
    state.weather = readWeather(data, Date.now());
  } catch {
    if (request !== weatherRequest) return;
    state.weather = { current: null, hourly: [], forecast: [] };
  } finally {
    clearTimeout(timeout);
  }
  const now = Date.now();
  const quarter = HOUR / 4;
  const expires = state.weather.current
    ? Date.parse(state.weather.current.time + "+07:00") + HOUR / 2 - now
    : Infinity;
  weatherTimer = setTimeout(fetchWeather, Math.min(quarter - now % quarter + 1000, Math.max(1000, expires)));
  windIndex = Math.max(0, Math.min(12, (Math.floor(now / HOUR) + 7) % 24 - 6));
  renderWeather();
}

function renderWeather() {
  const { current: c, hourly, loading } = state.weather;
  const status = c ? dayFormat.format(Date.parse(c.time + "+07:00")) + " " + c.time.slice(11,16) + " WIB"
    : loading ? "Memuat cuaca..." : "Cuaca tidak tersedia";
  byId("hdrWeather").textContent = c ? "Cuaca · " + status : status;
  byId("bannerWeather").textContent = "Bandara Dhoho Kediri · Open-Meteo · " + status +
    (c || loading ? "" : ". Periksa koneksi dan pilih Muat Ulang.") +
    " · Informasi pelengkap fase konstruksi, tidak divalidasi (Batasan Masalah no. 3).";
  byId("kCuaca").textContent = c ? wmoText(c.weather_code) : loading ? "Memuat..." : "Tidak tersedia";
  byId("kSuhu").textContent = measurement(c?.temperature_2m, " °C");
  byId("kTerasa").textContent = "terasa " + measurement(c?.apparent_temperature, " °C");
  byId("kLembap").textContent = measurement(c?.relative_humidity_2m, " %");
  byId("kAngin").textContent = measurement(c?.wind_speed_10m, " m/s", 2);
  byId("kHujan").textContent = measurement(c?.precipitation, " mm", 1);
  byId("rainInterval").textContent = c?.interval ? c.interval / 60 + " menit terakhir" : "Open-Meteo";
  byId("windChartBox").hidden = byId("windControls").hidden = !hourly.length;
  byId("windMessage").hidden = !!hourly.length;
  byId("windMessage").textContent = loading ? "Memuat data angin..." : "Data angin per jam belum lengkap.";
  renderWindChart(hourly);
  renderForecast();
  renderKeputusanCard();
}

function renderForecast() {
  const { forecast, loading } = state.weather;
  const list = byId("forecastList");
  list.replaceChildren();
  byId("forecastControls").hidden = !forecast.length;
  byId("forecastMessage").hidden = !!forecast.length;
  if (!forecast.length) {
    byId("forecastMessage").textContent = loading ? "Memuat prakiraan..." : "Prakiraan 24 jam belum tersedia. Pilih Muat Ulang untuk mencoba lagi.";
    return;
  }

  const start = forecastPage * 6;
  const hours = forecast.slice(start, start + 6);
  byId("forecastPrev").disabled = forecastPage === 0;
  byId("forecastNext").disabled = start + hours.length >= forecast.length;
  byId("forecastRange").textContent = hours[0].jam + " - " + hours[5].jam + " · " + (forecastPage + 1) + "/4";
  list.innerHTML = hours.map(p => `
    <li>
      <time datetime="${new Date(p.time).toISOString()}"><b>${escHtml(p.jam)}</b> ${dayFormat.format(p.time)}</time>
      <div class="forecast-temp"><b>${measurement(p.suhu, " °C")}</b> ${escHtml(p.cuaca)}</div>
      <div>Peluang hujan <b>${measurement(p.peluang, "%")}</b></div>
      <div>Curah hujan <b>${measurement(p.hujan, " mm", 1)}</b></div>
      <div>Angin <b>${measurement(p.angin, " m/s", 2)}</b></div>
    </li>`).join("");
}

function selectWind(index) {
  const point = state.weather.hourly[index];
  if (!point) return;
  windIndex = index;
  byId("windPrev").disabled = index === 0;
  byId("windNext").disabled = index === state.weather.hourly.length - 1;
  byId("windReading").textContent = point.jam + " WIB · " + measurement(point.angin, " m/s", 2) +
    (point.angin > 8 ? " · Di atas batas" : "");
  byId("windSvg").querySelectorAll("circle").forEach((dot, i) => dot.setAttribute("r", i === index ? 7 : 4));
}

function renderWindChart(points) {
  const svg = document.getElementById("windSvg");
  if (!points.length) {
    svg.replaceChildren();
    byId("windReading").textContent = "";
    return;
  }
  const W = svg.clientWidth || 640;
  const H = Math.min(350, Math.max(210, Math.round(W * 0.52)));
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const pad = { top: 20, right: 20, bottom: 36, left: 36 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxVal = Math.max(9.5, ...points.map(p => p.angin + 1));
  const yMax = Math.ceil(maxVal / 2) * 2;

  const xPos = idx => pad.left + (points.length > 1 ? (idx / (points.length - 1)) * plotW : plotW / 2);
  const yPos = val => pad.top + plotH - (val / yMax) * plotH;

  let html = "";
  for (let v = 0; v <= yMax; v += 2) {
    const y = yPos(v);
    html += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#EEF1F5" stroke-width="1"/>`;
    html += `<text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#5B6573">${v}</text>`;
  }

  const yLim = yPos(8.0);
  html += `<line x1="${pad.left}" y1="${yLim}" x2="${W - pad.right}" y2="${yLim}" stroke="#B45309" stroke-width="2" stroke-dasharray="5,5"/>`;
  html += `<text x="${W - pad.right - 4}" y="${yLim - 6}" text-anchor="end" font-size="10.5" font-weight="700" fill="#B45309">Batas SWA 8,0 m/s</text>`;

  const linePts = points.map((p, i) => `${xPos(i).toFixed(1)},${yPos(p.angin).toFixed(1)}`);
  const areaPts = [`${xPos(0).toFixed(1)},${yPos(0).toFixed(1)}`, ...linePts, `${xPos(points.length - 1).toFixed(1)},${yPos(0).toFixed(1)}`].join(" ");
  html += `<polygon points="${areaPts}" fill="rgba(47,109,181,0.09)"/>`;
  html += `<polyline points="${linePts.join(" ")}" fill="none" stroke="#2F6DB5" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;

  const labelStep = Math.max(1, Math.ceil((points.length - 1) * 38 / plotW));
  points.forEach((p, i) => {
    const x = xPos(i);
    const y = yPos(p.angin);
    const over = p.angin > 8.0;
    if (i % labelStep === 0) {
      html += `<text x="${x}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#5B6573">${escHtml(p.jam)}</text>`;
    }
    html += `<circle cx="${x}" cy="${y}" fill="${over ? "#B91C1C" : "#2F6DB5"}" stroke="#FFFFFF" stroke-width="1.5"/>`;
  });

  const step = plotW / (points.length - 1);
  points.forEach((p, i) => {
    html += `<rect x="${xPos(i) - step / 2}" y="0" width="${step}" height="${H}" fill="transparent"
      style="cursor:pointer" onmouseenter="selectWind(${i})" onclick="selectWind(${i})"/>`;
  });
  svg.innerHTML = html;
  selectWind(windIndex);
}

// ==================== TABS & EMBED ====================
window.switchTab = function(tab) {
  state.activeTab = tab;
  document.getElementById("tabDashboard").setAttribute("aria-pressed", tab === "dashboard");
  document.getElementById("tabLapangan").setAttribute("aria-pressed", tab === "lapangan");
  document.getElementById("tabDashboard").classList.toggle("active", tab === "dashboard");
  document.getElementById("tabLapangan").classList.toggle("active", tab === "lapangan");
  document.getElementById("viewDashboard").classList.toggle("active", tab === "dashboard");
  document.getElementById("viewLapangan").classList.toggle("active", tab === "lapangan");
  window.scrollTo(0, 0);
};

function setEmbedState(kind, url) {
  const overlay = byId("embedStatus");
  const spinner = byId("embedSpinner");
  const textEl = byId("embedStatusText");
  const actions = byId("embedErrorActions");
  const fallbackLink = byId("embedFallbackLink");

  clearTimeout(embedLoadTimer);
  if (kind === "ready" || kind === "none") {
    overlay.hidden = true;
    return;
  }
  if (url) fallbackLink.href = url;
  overlay.hidden = false;
  if (kind === "loading") {
    spinner.hidden = false;
    actions.hidden = true;
    textEl.textContent = "Memuat Dashboard Power BI...";
    embedLoadTimer = setTimeout(() => {
      setEmbedState("timeout", url);
    }, 14000);
  } else if (kind === "offline") {
    spinner.hidden = true;
    actions.hidden = false;
    textEl.textContent = "Koneksi internet terputus. Periksa jaringan lalu muat ulang dashboard.";
  } else {
    spinner.hidden = true;
    actions.hidden = false;
    textEl.textContent = "Dashboard Power BI membutuhkan waktu lebih lama. Muat ulang atau buka di tab baru.";
  }
}

function renderEmbed(forceReload = false) {
  const mode = document.body.dataset.mode;
  const url = getPbiUrl(mode) || getPbiUrl("desktop");
  const frame = document.getElementById("pbiFrame");
  const box = document.getElementById("embedSetupBox");
  byId("reportHelp").hidden = !isValidHttpsUrl(url);
  if (url && isValidHttpsUrl(url)) {
    byId("openReport").href = url;
    frame.style.display = "block";
    box.style.display = "none";
    if (!navigator.onLine) {
      setEmbedState("offline", url);
      return;
    }
    if (forceReload || frame.src !== url) {
      setEmbedState("loading", url);
      frame.src = url;
    }
  } else {
    setEmbedState("none");
    frame.style.display = "none";
    box.style.display = "block";
  }
}

window.applyQuickPbiUrl = function() {
  const val = document.getElementById("quickPbiUrl").value.trim();
  if (!isValidHttpsUrl(val)) {
    showToast("Masukkan tautan HTTPS Power BI yang valid (https://app.powerbi.com/view?r=...).", "err");
    return;
  }
  const key = document.body.dataset.mode === "mobile" ? "bim8d_pbi_mobile_url" : "bim8d_pbi_url";
  localStorage.setItem(key, val);
  renderEmbed(true);
  showToast("Dashboard Power BI berhasil dimuat.", "ok");
};

// ==================== AUTH / PASSWORD HSE ====================
function applyAuthUI() {
  document.body.classList.toggle("hse-unlocked", state.isUnlocked);
  const btnAuth = document.getElementById("btnAuth");
  const btnLogout = document.getElementById("btnLogout");
  const selKep = document.getElementById("keputusanSelect");
  const lockTag = document.getElementById("keputusanLockTag");

  if (state.isUnlocked) {
    btnAuth.className = "auth-btn unlocked";
    btnAuth.innerHTML = `${ICONS.unlock}<span>Mode Edit HSE Aktif</span>`;
    btnLogout.style.display = "inline-block";
    selKep.disabled = false;
    lockTag.innerHTML = ICONS.unlock;
  } else {
    btnAuth.className = "auth-btn";
    btnAuth.innerHTML = `${ICONS.lock}<span><span class="auth-prefix">Mode </span>Edit HSE</span>`;
    btnLogout.style.display = "none";
    selKep.disabled = true;
    lockTag.innerHTML = ICONS.lock;
  }

  ["badgeLalu", "badgeArea", "badgeCatatan"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = "mode-badge " + (state.isUnlocked ? "editable" : "readonly");
    el.innerHTML = state.isUnlocked ? `${ICONS.unlock}<span>Mode Edit HSE</span>` : "Hanya Lihat";
  });

  renderLapangan();
}

window.openLoginModal = function() {
  if (state.isUnlocked) {
    switchTab("lapangan");
    showToast("Mode Edit HSE sudah aktif. Anda dapat langsung mengubah data.", "ok");
    return;
  }
  const gasUrl = getGasUrl();
  const hint = document.getElementById("loginModeHint");
  if (gasUrl && isValidHttpsUrl(gasUrl)) {
    hint.innerHTML = "<strong>Verifikasi Server Aktif:</strong> Password diverifikasi langsung di server Google Apps Script dan tidak disimpan dalam kode website.";
  } else {
    hint.innerHTML = "<strong>Mode Demo Lokal:</strong> Password diverifikasi secara lokal di browser (default awal: <code>HSE2026</code>). Hubungkan Google Apps Script di <code>config.js</code> untuk sinkronisasi online lintas perangkat.";
  }
  document.getElementById("loginErr").textContent = "";
  document.getElementById("inputPassword").value = "";
  byId("inputPassword").type = "password";
  if (byId("btnTogglePass")) byId("btnTogglePass").textContent = "Lihat";
  byId("modalLogin").showModal();
};

window.closeLoginModal = function() {
  byId("modalLogin").close();
};

window.togglePassVis = function() {
  const inp = document.getElementById("inputPassword");
  const showing = inp.type === "password";
  inp.type = showing ? "text" : "password";
  if (byId("btnTogglePass")) byId("btnTogglePass").textContent = showing ? "Sembunyikan" : "Lihat";
};

window.submitLogin = async function(evt) {
  evt.preventDefault();
  const pass = document.getElementById("inputPassword").value.trim();
  const errEl = document.getElementById("loginErr");
  const btn = document.getElementById("btnSubmitLogin");
  if (!pass) return;

  errEl.textContent = "";
  btn.disabled = true;
  btn.textContent = "Memeriksa...";

  try {
    const gasUrl = getGasUrl();
    if (gasUrl && isValidHttpsUrl(gasUrl)) {
      const res = await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "verify", password: pass }),
        redirect: "follow"
      });
      const data = await res.json();
      if (!data || !data.ok) {
        errEl.textContent = (data && data.error) || "Password HSE salah.";
        return;
      }
      state.kondisi = data.kondisi || state.kondisi;
      state.catatan = data.catatan || state.catatan;
      state.keputusan = Object.assign(state.keputusan, data.keputusan || {});
      state.cloudSynced = true;
      saveLocalState();
    } else {
      const expected = (CFG.LOCAL_PASSWORD_SHA256 || "471c1404d6d1d2478aa3132ea69ff5a7ceacdac771627a7091d62cb64a4c03fd").toLowerCase();
      if (sha256Hex(pass) !== expected) {
        errEl.textContent = "Password HSE salah. (Default mode lokal: HSE2026)";
        return;
      }
    }

    state.isUnlocked = true;
    state.sessionPassword = pass;
    sessionStorage.setItem("bim8d_hse_unlocked", "1");
    sessionStorage.setItem("bim8d_hse_pass", pass);
    closeLoginModal();
    applyAuthUI();
    updateSyncBadge();
    switchTab("lapangan");
    showToast("Login berhasil. Mode Edit HSE aktif.", "ok");
  } catch {
    errEl.textContent = "Tidak dapat menghubungi server Apps Script. Periksa URL dan koneksi internet.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Buka Mode Edit";
  }
};

window.logoutHSE = function(silent = false) {
  state.isUnlocked = false;
  state.sessionPassword = "";
  sessionStorage.removeItem("bim8d_hse_unlocked");
  sessionStorage.removeItem("bim8d_hse_pass");
  applyAuthUI();
  if (!silent) showToast("Mode Edit HSE dikunci kembali (Hanya Lihat).", "ok");
};

// ==================== RENDER INFO LAPANGAN ====================
function renderJobSlicer() {
  const items = [{ kode: "ALL", nama: "Pilih semua" }, ...JOBS];
  document.getElementById("jobSlicer").innerHTML = items.map(it =>
    `<button type="button" class="slicer-tile ${state.activeJob === it.kode ? "active" : ""}" aria-pressed="${state.activeJob === it.kode}" onclick="selectJob('${it.kode}')">${escHtml(it.nama)}</button>`
  ).join("");

  const optsHtml = JOBS.map(j => `<option value="${j.kode}">${escHtml(j.nama)} (${j.kode})</option>`).join("");
  ["newLaluJob", "newAreaJob", "newCatJob"].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = optsHtml;
    sel.value = state.activeJob !== "ALL" ? state.activeJob : (prev || "GD");
  });
}

window.selectJob = function(kode) {
  state.activeJob = kode;
  renderLapangan();
};

function renderLapangan() {
  renderJobSlicer();
  const isAll = state.activeJob === "ALL";
  const jobObj = JOBS.find(j => j.kode === state.activeJob);
  const subHint = state.isUnlocked
    ? "Mode Edit HSE aktif: ubah status, edit teks, atau tambah item baru."
    : "Tampilan publik (hanya lihat). Klik Mode Edit HSE untuk mengubah.";

  document.getElementById("subLalu").textContent = isAll
    ? `Seluruh 5 dokumen JSA · ${subHint}`
    : `${jobObj.nama} (${jobObj.doc}) · ${subHint}`;
  document.getElementById("subArea").textContent = isAll
    ? `Checklist K3 5 dokumen JSA · ${subHint}`
    : `${jobObj.nama} (${jobObj.doc}) · ${subHint}`;

  const selKep = document.getElementById("keputusanSelect");
  selKep.value = state.keputusan[state.activeJob] || "Otomatis";

  const optsLalu = ["Lancar", "Terkendali", "Padat", "Macet", "Ya", "Tidak"];
  const optsArea = ["Ya", "Aman", "Perlu dicek", "Tidak", "Tidak aman"];

  const renderKondisiTable = (kel, opts) => {
    const rows = state.kondisi.filter(r => r.kel === kel && (isAll || r.kode === state.activeJob));
    if (!rows.length) {
      return `<tr><td colspan="${state.isUnlocked ? 3 : 2}" style="color:#5B6573;text-align:center;padding:12px;">Belum ada item kondisi untuk filter ini.</td></tr>`;
    }
    return rows.map(r => {
      const chip = isAll ? `<span class="job-chip">${escHtml(r.kode)}</span>` : "";
      const statusCell = state.isUnlocked
        ? `<select class="status-sel ${statusClass(r.status)}" aria-label="Status ${escHtml(r.item)}" onchange="updateKondisiStatus('${escHtml(r.id)}', this.value)">
             ${opts.map(o => `<option value="${escHtml(o)}" ${o === r.status ? "selected" : ""}>${escHtml(o)}</option>`).join("")}
           </select>`
        : `<span class="status-pill ${statusClass(r.status)}">${escHtml(r.status)}</span>`;
      const actionCell = state.isUnlocked
        ? `<td class="hse-only-cell" style="white-space:nowrap;">
             <button type="button" class="btn-edit-sm" onclick="editKondisiText('${escHtml(r.id)}')" title="Ubah teks">Edit</button>
             <button type="button" class="btn-danger-sm" onclick="deleteKondisi('${escHtml(r.id)}')" title="Hapus" aria-label="Hapus item">×</button>
           </td>`
        : "";
      return `<tr><td>${chip}${escHtml(r.item)}</td><td>${statusCell}</td>${actionCell}</tr>`;
    }).join("");
  };

  document.getElementById("tbodyLalu").innerHTML = renderKondisiTable("Lalu lintas", optsLalu);
  document.getElementById("tbodyArea").innerHTML = renderKondisiTable("Area kerja", optsArea);

  const fallbackTgl = todayIso();
  const catRows = state.catatan
    .filter(c => isAll || c.kode === state.activeJob)
    .slice()
    .sort((a, b) => {
      const ta = String(a.tanggal || fallbackTgl);
      const tb = String(b.tanggal || fallbackTgl);
      if (tb !== ta) return tb.localeCompare(ta);
      return String(a.jam || "").localeCompare(String(b.jam || ""));
    });

  document.getElementById("tbodyCatatan").innerHTML = catRows.length
    ? catRows.map(c => {
        const tglShow = formatDateId(c.tanggal || fallbackTgl);
        const actCell = state.isUnlocked
          ? `<td class="hse-only-cell" style="white-space:nowrap;">
               <button type="button" class="btn-edit-sm" onclick="editCatatanItem('${escHtml(c.id)}')" title="Edit catatan">Edit</button>
               <button type="button" class="btn-danger-sm" onclick="deleteCatatan('${escHtml(c.id)}')" title="Hapus" aria-label="Hapus catatan">×</button>
             </td>`
          : "";
        return `<tr>
          <td><span class="date-tag">${escHtml(tglShow)}</span></td>
          <td><strong>${escHtml(c.jam)}</strong></td>
          <td>${escHtml(jobName(c.kode))}</td>
          <td>${escHtml(c.pelapor)}</td>
          <td>${escHtml(c.catatan)}</td>
          ${actCell}
        </tr>`;
      }).join("")
    : `<tr><td colspan="${state.isUnlocked ? 6 : 5}" style="color:#5B6573;text-align:center;padding:12px;">Belum ada catatan lapangan untuk filter ini.</td></tr>`;

  renderKeputusanCard();
}

function renderKeputusanCard() {
  const isAll = state.activeJob === "ALL";
  const jobLabel = isAll ? "Semua Pekerjaan" : jobName(state.activeJob);
  const mode = state.keputusan[state.activeJob] || "Otomatis";
  const relevant = state.kondisi.filter(r => isAll || r.kode === state.activeJob);
  const hasStop = relevant.some(r => ["Tidak", "Tidak aman", "Macet"].includes(r.status));
  const hasWarn = relevant.some(r => ["Perlu dicek", "Padat"].includes(r.status));

  let val = "Boleh dilanjutkan";
  let sub = "Otomatis · Cuaca saat ini dan checklist";
  let cls = "status-ok";

  if (mode === "Boleh dilanjutkan") {
    val = "Boleh dilanjutkan";
    sub = "Dipilih pengawas/HSE";
    cls = "status-ok";
  } else if (mode === "Dilanjutkan dgn pengawasan") {
    val = "Lanjut dgn pengawasan";
    sub = "Dipilih pengawas/HSE · pengawasan ketat";
    cls = "status-warn";
  } else if (mode === "Tidak dilanjutkan (SWA)") {
    val = "Tidak dilanjutkan (SWA)";
    sub = "Dihentikan sementara (SWA) oleh HSE";
    cls = "status-stop";
  } else {
    const { current, loading } = state.weather;
    if (hasStop) {
      val = "Tidak dilanjutkan (SWA)";
      sub = "Syarat kondisi area/lalu lintas belum aman";
      cls = "status-stop";
    } else if (!current) {
      val = loading ? "Menunggu data" : "Cuaca tidak tersedia";
      sub = "Keputusan otomatis belum tersedia";
      cls = "status-warn";
    } else if (current.wind_speed_10m > 8.0) {
      val = "Tidak dilanjutkan (SWA)";
      sub = "Angin > 8,0 m/s · wajib SWA (JSA)";
      cls = "status-stop";
    } else if (current.precipitation > 0) {
      val = "Tidak dilanjutkan (SWA)";
      sub = "Terjadi hujan · tunda kerja ketinggian";
      cls = "status-stop";
    } else if (!state.cloudSynced || !relevant.length || relevant.some(r => statusClass(r.status) === "stop")) {
      val = "Menunggu checklist";
      sub = "Keputusan otomatis belum tersedia";
      cls = "status-warn";
    } else if (hasWarn) {
      val = "Lanjut dgn pengawasan";
      sub = "Ada item perlu dicek/padat";
      cls = "status-warn";
    }
  }

  if (mode !== "Otomatis") {
    sub = state.cloudSynced ? sub : "Pilihan HSE lokal · Belum tersinkron";
    if (!state.weather.current) sub += " · Cuaca belum tersedia";
    if ((!state.cloudSynced || !state.weather.current) && cls === "status-ok") cls = "status-warn";
  }
  const card = document.getElementById("kKeputusanCard");
  card.className = "kpi-card " + cls;
  document.getElementById("kKeputusanTitle").textContent = `Keputusan · ${jobLabel}`;
  document.getElementById("kKeputusanVal").textContent = val;
  document.getElementById("kKeputusanSub").textContent = sub;
}

// ==================== CRUD ACTIONS (HSE ONLY) ====================
function requireHSE() {
  if (!state.isUnlocked) {
    openLoginModal();
    return false;
  }
  return true;
}

window.onKeputusanChange = async function() {
  if (!requireHSE()) return;
  const mode = document.getElementById("keputusanSelect").value;
  state.keputusan[state.activeJob] = mode;
  renderKeputusanCard();
  const res = await postCloudAction({ action: "saveKeputusan", kode: state.activeJob, mode });
  if (res.localOnly) {
    saveLocalState();
    showToast("Keputusan kerja diperbarui (Mode Lokal).", "ok");
  }
};

window.updateKondisiStatus = async function(id, newStatus) {
  if (!requireHSE()) return;
  const row = state.kondisi.find(r => r.id === id);
  if (!row) return;
  row.status = newStatus;
  renderLapangan();
  const res = await postCloudAction({ action: "updateKondisi", id, status: newStatus });
  if (res.localOnly) {
    saveLocalState();
    showToast("Status kondisi diperbarui (Mode Lokal).", "ok");
  }
};

window.editKondisiText = async function(id) {
  if (!requireHSE()) return;
  const row = state.kondisi.find(r => r.id === id);
  if (!row) return;
  const updated = prompt("Ubah uraian item kondisi:", row.item);
  if (updated === null || !updated.trim() || updated.trim() === row.item) return;
  row.item = updated.trim();
  renderLapangan();
  const res = await postCloudAction({ action: "updateKondisi", id, item: row.item });
  if (res.localOnly) {
    saveLocalState();
    showToast("Uraian item diperbarui (Mode Lokal).", "ok");
  }
};

window.addKondisi = async function(kel) {
  if (!requireHSE()) return;
  const isLalu = kel === "Lalu lintas";
  const jobSel = document.getElementById(isLalu ? "newLaluJob" : "newAreaJob");
  const inp = document.getElementById(isLalu ? "newLaluItem" : "newAreaItem");
  const stSel = document.getElementById(isLalu ? "newLaluStatus" : "newAreaStatus");
  const text = inp.value.trim();
  if (!text) {
    showToast("Isi uraian item kondisi terlebih dahulu.", "err");
    return;
  }
  const payload = { action: "addKondisi", kode: jobSel.value, kel, item: text, status: stSel.value };
  inp.value = "";
  const res = await postCloudAction(payload);
  if (res.localOnly) {
    state.kondisi.push({ id: "K-" + Date.now().toString().slice(-6), kode: payload.kode, kel, item: text, status: payload.status });
    saveLocalState();
    renderLapangan();
    showToast("Item baru ditambahkan (Mode Lokal).", "ok");
  }
};

window.deleteKondisi = async function(id) {
  if (!requireHSE()) return;
  if (!confirm("Hapus item kondisi ini?")) return;
  const res = await postCloudAction({ action: "deleteKondisi", id });
  if (res.localOnly) {
    state.kondisi = state.kondisi.filter(r => r.id !== id);
    saveLocalState();
    renderLapangan();
    showToast("Item dihapus (Mode Lokal).", "ok");
  }
};

window.addCatatan = async function() {
  if (!requireHSE()) return;
  const tanggal = (document.getElementById("newCatTanggal") && document.getElementById("newCatTanggal").value) || todayIso();
  const jam = document.getElementById("newCatJam").value || "10:30";
  const kode = document.getElementById("newCatJob").value || "GD";
  const pelaporInp = document.getElementById("newCatPelapor");
  const teksInp = document.getElementById("newCatTeks");
  const teks = teksInp.value.trim();
  if (!teks) {
    showToast("Tulis isi catatan lapangan terlebih dahulu.", "err");
    return;
  }
  const jobObj = JOBS.find(j => j.kode === kode);
  const pelapor = pelaporInp.value.trim() || (jobObj ? jobObj.hse : "HSE");
  teksInp.value = "";
  const payload = { action: "addCatatan", tanggal, jam, kode, pelapor, catatan: teks };
  const res = await postCloudAction(payload);
  if (res.localOnly) {
    state.catatan.push({ id: "C-" + Date.now().toString().slice(-6), tanggal, jam, kode, pelapor, catatan: teks });
    saveLocalState();
    renderLapangan();
    showToast("Catatan lapangan ditambahkan (Mode Lokal).", "ok");
  }
};

window.editCatatanItem = async function(id) {
  if (!requireHSE()) return;
  const row = state.catatan.find(c => c.id === id);
  if (!row) return;
  const newText = prompt("Ubah isi catatan lapangan:", row.catatan);
  if (newText === null || !newText.trim()) return;
  const curTgl = row.tanggal || todayIso();
  const newTgl = prompt("Tanggal catatan (format YYYY-MM-DD):", curTgl);
  if (newTgl === null) return;
  const finalTgl = /^\d{4}-\d{2}-\d{2}$/.test(newTgl.trim()) ? newTgl.trim() : curTgl;
  if (newText.trim() === row.catatan && finalTgl === curTgl) return;
  row.catatan = newText.trim();
  row.tanggal = finalTgl;
  renderLapangan();
  const res = await postCloudAction({ action: "updateCatatan", id, tanggal: finalTgl, catatan: row.catatan });
  if (res.localOnly) {
    saveLocalState();
    showToast("Catatan lapangan diperbarui (Mode Lokal).", "ok");
  }
};

window.deleteCatatan = async function(id) {
  if (!requireHSE()) return;
  if (!confirm("Hapus catatan lapangan ini?")) return;
  const res = await postCloudAction({ action: "deleteCatatan", id });
  if (res.localOnly) {
    state.catatan = state.catatan.filter(c => c.id !== id);
    saveLocalState();
    renderLapangan();
    showToast("Catatan dihapus (Mode Lokal).", "ok");
  }
};

window.resetToDefault = async function() {
  if (!requireHSE()) return;
  if (!confirm("Kembalikan seluruh Kondisi & Catatan ke data awal 5 dokumen JSA?")) return;
  const res = await postCloudAction({ action: "resetDefault" });
  if (res.localOnly) {
    state.kondisi = JSON.parse(JSON.stringify(DEFAULT_KONDISI));
    state.catatan = JSON.parse(JSON.stringify(DEFAULT_CATATAN));
    state.keputusan = { ALL: "Otomatis", BP: "Otomatis", PCPH: "Otomatis", GD: "Otomatis", DF: "Otomatis", SL: "Otomatis" };
    saveLocalState();
    renderLapangan();
    showToast("Data dikembalikan ke 5 JSA awal (Mode Lokal).", "ok");
  }
};

// ==================== CSV EXPORT & SETTINGS ====================
function escCsv(v) {
  return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
}

window.exportCSV = function(type) {
  const tgl = todayIso();
  const rows = type === "kondisi"
    ? [["Tanggal","Kode_Pekerjaan","Kelompok","Item","Status"], ...state.kondisi.map(r => [r.tanggal || tgl, r.kode, r.kel, r.item, r.status])]
    : [["Tanggal","Waktu","Kode_Pekerjaan","Pelapor","Catatan"], ...state.catatan.map(c => [c.tanggal || tgl, `${c.jam}:00`, c.kode, c.pelapor, c.catatan])];
  const csv = rows.map(r => r.map(escCsv).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = type === "kondisi" ? "Kondisi_Lapangan.csv" : "Catatan_Lapangan.csv";
  a.click();
  showToast(`Berhasil mengunduh ${a.download}.`, "ok");
};

window.openSettingsModal = function() {
  if (!requireHSE()) return;
  document.getElementById("setPbiUrl").value = getPbiUrl("desktop");
  document.getElementById("setMobilePbiUrl").value = getPbiUrl("mobile");
  document.getElementById("setGasUrl").value = getGasUrl();
  byId("modalSettings").showModal();
};

window.closeSettingsModal = function() {
  byId("modalSettings").close();
};

window.saveSettings = async function() {
  const pbi = document.getElementById("setPbiUrl").value.trim();
  const mobilePbi = document.getElementById("setMobilePbiUrl").value.trim();
  const gas = document.getElementById("setGasUrl").value.trim();
  if ((pbi && !isValidHttpsUrl(pbi)) || (mobilePbi && !isValidHttpsUrl(mobilePbi))) {
    showToast("Link Power BI harus diawali https://", "err");
    return;
  }
  if (gas && !isValidHttpsUrl(gas)) {
    showToast("URL Google Apps Script harus diawali https://", "err");
    return;
  }
  localStorage.setItem("bim8d_pbi_url", pbi);
  localStorage.setItem("bim8d_pbi_mobile_url", mobilePbi);
  reportPreview = { desktop: pbi, mobile: mobilePbi };
  localStorage.setItem("bim8d_gas_url", gas);
  closeSettingsModal();
  renderEmbed(true);
  if (gas) {
    await fetchCloudData(false);
  } else {
    updateSyncBadge();
    showToast("Pengaturan disimpan di browser.", "ok");
  }
};

window.copyConfigSnippet = async function() {
  const pbi = document.getElementById("setPbiUrl").value.trim();
  const mobilePbi = document.getElementById("setMobilePbiUrl").value.trim();
  const gas = document.getElementById("setGasUrl").value.trim();
  const config = { ...CFG, POWERBI_EMBED_URL: pbi, POWERBI_MOBILE_EMBED_URL: mobilePbi, APPS_SCRIPT_URL: gas };
  const snippet = `window.BIM8D_CONFIG = ${JSON.stringify(config, null, 2)};`;
  try {
    await navigator.clipboard.writeText(snippet);
    showToast("Kode config.js tersalin. Tempel ke file config.js sebelum upload.", "ok");
  } catch {
    prompt("Salin kode config.js ini:", snippet);
  }
};

window.refreshAllData = async function() {
  await Promise.all([fetchWeather(), fetchCloudData(false)]);
};

// ==================== MODAL PANDUAN PENGGUNAAN WEBSITE ====================
const guideDesktopScreen = matchMedia("(min-width: 901px)");
let guideState = { page: 1, loadedTarget: "", previewReady: false };
let guideLoadTimer = null;

function setGuidePreviewStatus(kind, url, page) {
  const overlay = byId("guidePreviewStatus");
  const spinner = byId("guideSpinner");
  const textEl = byId("guideStatusText");
  const actions = byId("guideErrorActions");
  const openBtn = byId("guideStatusOpenBtn");

  clearTimeout(guideLoadTimer);
  if (kind === "ready" || kind === "none") {
    overlay.hidden = true;
    return;
  }
  if (url) openBtn.href = `${url}#page=${page || 1}`;
  overlay.hidden = false;
  if (kind === "loading") {
    spinner.hidden = false;
    actions.hidden = true;
    textEl.textContent = guideState.previewReady
      ? `Membuka halaman ${page || 1} di pratinjau...`
      : "Memuat pratinjau PDF (5,0 MB)...";
    guideLoadTimer = setTimeout(() => {
      setGuidePreviewStatus("timeout", url, page);
    }, 12000);
  } else if (kind === "offline") {
    spinner.hidden = true;
    actions.hidden = false;
    textEl.textContent = "Koneksi terputus saat memuat pratinjau PDF. Periksa jaringan lalu coba lagi, atau buka langsung.";
  } else {
    spinner.hidden = true;
    actions.hidden = false;
    textEl.textContent = "Pratinjau PDF tidak muncul atau membutuhkan waktu lebih lama. Coba muat ulang atau buka PDF di tab baru.";
  }
}

function updateGuideTocHint() {
  const hint = byId("guideTocHint");
  if (!hint) return;
  hint.textContent = guideDesktopScreen.matches
    ? "Pilih bab untuk berpindah halaman pada pratinjau PDF."
    : "Ketuk bab untuk membuka PDF di tab baru pada halaman tersebut.";
}

function updateGuideActiveToc(page) {
  const item = GUIDE_TOC.find(entry => entry.page === page) || GUIDE_TOC[0];
  const labelEl = byId("guidePreviewLabel");
  if (labelEl && item) {
    labelEl.textContent = `Hal. ${item.page} · ${item.bab}: ${item.judul}`;
  }
  const links = document.querySelectorAll("#guideTocList .guide-toc-item");
  links.forEach(link => {
    const isCurrent = Number(link.dataset.page) === page && guideDesktopScreen.matches;
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function renderGuideToc(url) {
  const list = byId("guideTocList");
  if (!list) return;
  list.innerHTML = GUIDE_TOC.map(item => `
    <li>
      <a class="guide-toc-item" data-page="${item.page}" href="${escHtml(url)}#page=${item.page}" target="_blank" rel="noopener noreferrer">
        <span class="guide-page-tag">Hal. ${item.page}</span>
        <span class="guide-toc-text">
          <span class="guide-toc-bab">${escHtml(item.bab)}</span>
          <span class="guide-toc-title">${escHtml(item.judul)}</span>
        </span>
      </a>
    </li>`).join("");

  list.querySelectorAll(".guide-toc-item").forEach(link => {
    link.addEventListener("click", event => {
      if (!guideDesktopScreen.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      const targetPage = Number(link.dataset.page) || 1;
      loadGuidePreview(targetPage, true);
    });
  });
  updateGuideActiveToc(guideState.page);
}

function loadGuidePreview(page = 1, forceReload = false) {
  const url = getGuidePdfUrl();
  if (!url || !guideDesktopScreen.matches) return;

  guideState.page = page;
  updateGuideActiveToc(page);

  const target = `${url}#page=${page}&view=FitH&navpanes=0`;
  if (!forceReload && guideState.previewReady && guideState.loadedTarget === target) {
    setGuidePreviewStatus("ready", url, page);
    return;
  }

  if (!navigator.onLine && !guideState.previewReady) {
    setGuidePreviewStatus("offline", url, page);
    return;
  }

  guideState.loadedTarget = target;
  setGuidePreviewStatus("loading", url, page);

  const wrap = byId("guideFrameWrap");
  const prev = byId("guidePdfFrame");
  const frame = document.createElement("iframe");
  frame.id = "guidePdfFrame";
  frame.className = "guide-pdf-frame";
  frame.title = "Pratinjau PDF Panduan Penggunaan Website BIM 8D K3";
  frame.width = 800;
  frame.height = 600;
  frame.addEventListener("load", () => {
    guideState.previewReady = true;
    setGuidePreviewStatus("ready", url, page);
  });
  frame.addEventListener("error", () => {
    setGuidePreviewStatus("error", url, page);
  });
  if (prev) {
    prev.replaceWith(frame);
  } else {
    wrap.appendChild(frame);
  }
  frame.src = target;
}

window.openGuideModal = function(initialPage) {
  const url = getGuidePdfUrl();
  const dlBtn = byId("guideDownloadBtn");
  const openBtn = byId("guideOpenTabBtn");
  const actionsWrap = byId("guideActions");
  const emptyEl = byId("guideEmptyState");
  const bodyEl = byId("guideBody");

  if (!url) {
    actionsWrap.hidden = true;
    bodyEl.hidden = true;
    emptyEl.hidden = false;
    dlBtn.removeAttribute("href");
    openBtn.removeAttribute("href");
    byId("modalGuide").showModal();
    return;
  }

  actionsWrap.hidden = false;
  bodyEl.hidden = false;
  emptyEl.hidden = true;

  const filename = getGuidePdfFilename(url);
  dlBtn.href = url;
  dlBtn.download = filename;
  openBtn.href = url;
  byId("guideStatusOpenBtn").href = url;

  if (Number.isInteger(initialPage) && initialPage >= 1 && initialPage <= GUIDE_TOC.length) {
    guideState.page = initialPage;
  }

  updateGuideTocHint();
  renderGuideToc(url);

  const dialog = byId("modalGuide");
  if (!dialog.open) {
    dialog.showModal();
    byId("guideCloseBtn").focus({ preventScroll: true });
  }
  if (guideDesktopScreen.matches) {
    loadGuidePreview(guideState.page, false);
  }
};

window.closeGuideModal = function() {
  clearTimeout(guideLoadTimer);
  byId("modalGuide").close();
};

// ==================== INIT ====================
(async function init() {
  if (CFG.PROJECT_TITLE) document.getElementById("hdrTitle").textContent = CFG.PROJECT_TITLE;
  if (CFG.PROJECT_SUBTITLE) document.getElementById("hdrSub").textContent = CFG.PROJECT_SUBTITLE;
  const catTglEl = document.getElementById("newCatTanggal");
  if (catTglEl) catTglEl.value = todayIso();

  byId("pbiFrame").addEventListener("load", () => {
    setEmbedState("ready");
  });
  byId("embedRetryBtn").onclick = () => renderEmbed(true);

  loadLocalState();
  const savedMode = localStorage.getItem("bim8d_display_mode");
  modePicker.value = ["mobile", "desktop"].includes(savedMode) ? savedMode : "auto";
  modePicker.addEventListener("change", () => {
    localStorage.setItem("bim8d_display_mode", modePicker.value);
    applyDisplayMode();
  });
  mobileScreen.addEventListener("change", applyDisplayMode);
  applyDisplayMode();

  byId("reportHelp").onclick = () => byId("modalReport").showModal();
  byId("reloadReport").onclick = () => {
    byId("modalReport").close();
    renderEmbed(true);
  };
  byId("openReport").onclick = () => byId("modalReport").close();
  byId("openGuideFromReport").onclick = () => {
    byId("modalReport").close();
    openGuideModal();
  };
  byId("guideReloadPreviewBtn").onclick = () => loadGuidePreview(guideState.page, true);
  byId("guideRetryBtn").onclick = () => loadGuidePreview(guideState.page, true);
  byId("modalGuide").addEventListener("close", () => clearTimeout(guideLoadTimer));
  guideDesktopScreen.addEventListener("change", () => {
    updateGuideTocHint();
    updateGuideActiveToc(guideState.page);
    if (byId("modalGuide").open && guideDesktopScreen.matches) {
      loadGuidePreview(guideState.page, false);
    }
  });
  document.querySelectorAll("dialog").forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("keydown", event => {
      if (event.key !== "Tab") return;
      const controls = [...dialog.querySelectorAll("button:enabled, input:enabled, select:enabled, a[href]")]
        .filter(el => el.offsetParent !== null && !el.closest("[hidden]"));
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  });
  byId("forecastPrev").onclick = () => { forecastPage--; renderForecast(); };
  byId("forecastNext").onclick = () => { forecastPage++; renderForecast(); };
  byId("windPrev").onclick = () => selectWind(windIndex - 1);
  byId("windNext").onclick = () => selectWind(windIndex + 1);
  window.addEventListener("offline", () => {
    state.cloudSynced = false;
    updateSyncBadge();
    fetchWeather();
    if (state.activeTab === "dashboard") setEmbedState("offline", byId("openReport").href);
  });
  window.addEventListener("online", () => {
    refreshAllData();
    if (state.activeTab === "dashboard") renderEmbed(true);
  });
  document.addEventListener("visibilitychange", () => {
    const quarter = HOUR / 4;
    const outdated = Math.floor((state.weather.fetched || 0) / quarter) !== Math.floor(Date.now() / quarter);
    if (!document.hidden && !state.weather.loading && outdated) fetchWeather();
  });

  if (sessionStorage.getItem("bim8d_hse_unlocked") === "1" && sessionStorage.getItem("bim8d_hse_pass")) {
    state.isUnlocked = true;
    state.sessionPassword = sessionStorage.getItem("bim8d_hse_pass");
  }

  applyAuthUI();
  updateSyncBadge();
  let chartWidth = 0;
  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width && width !== chartWidth) {
      chartWidth = width;
      requestAnimationFrame(() => renderWindChart(state.weather.hourly));
    }
  }).observe(document.getElementById("windChartBox"));

  await Promise.all([fetchWeather(), fetchCloudData(true)]);
})();
