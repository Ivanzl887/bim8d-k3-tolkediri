/**
 * ============================================================================
 * KONFIGURASI PORTAL WEBSITE BIM 8D K3
 * ============================================================================
 */
window.BIM8D_CONFIG = {
  // 1. Tautan "Publish to web" untuk desktop dan mobile
  POWERBI_EMBED_URL: "https://app.powerbi.com/view?r=eyJrIjoiYmRiMjk1ZDMtMzI2YS00ZjM5LTk1NGUtNTc4NGIxMWM0ZjUwIiwidCI6IjA2NWRlODU2LTE3NzAtNGZiZS05N2U0LTdjZTA1MTMxYThhNSIsImMiOjEwfQ%3D%3D",
  POWERBI_MOBILE_EMBED_URL: "https://app.powerbi.com/view?r=eyJrIjoiMDNjOWJmOGUtMGQyMy00NTMzLWFmOGItY2M4ZTNlMmVlZGJlIiwidCI6IjA2NWRlODU2LTE3NzAtNGZiZS05N2U0LTdjZTA1MTMxYThhNSIsImMiOjEwfQ%3D%3D",

  // 2. URL Web App Google Apps Script (Backend Google Sheets ber-password HSE)
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbz0v97e740y7ufGIvdMDzf7g-e-n4v9TUaTWSBZxvX9erZawbw4GOgvtOCrdexI5HmZ/exec",

  // 3. Dokumen PDF panduan operasional website (relatif dari root repo atau URL HTTPS)
  GUIDE_PDF_URL: "docs/Modul_Panduan_Interaktif_Website_BIM8D_K3_v25b.pdf",
  GUIDE_PDF_FILENAME: "Modul_Panduan_Interaktif_Website_BIM8D_K3_v25b.pdf",

  // 4. Judul header website
  PROJECT_TITLE: "Sistem Informasi K3 · BIM 8D",
  PROJECT_SUBTITLE: "Tol Kediri–Tulungagung Seksi 2 · Girder P3–P4",

  // 5. Hash SHA-256 fallback Mode Demo Lokal (saat APPS_SCRIPT_URL aktif,
  //    verifikasi password dilakukan 100% di sisi server Google Apps Script)
  LOCAL_PASSWORD_SHA256: "471c1404d6d1d2478aa3132ea69ff5a7ceacdac771627a7091d62cb64a4c03fd"
};
