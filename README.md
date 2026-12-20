# Sistem Informasi K3 - BIM 8D (Tol Kediri-Tulungagung Seksi 2)

Portal website interaktif Sistem Informasi Keselamatan dan Kesehatan Kerja (K3) berbasis **BIM 8D** untuk segmen struktur bawah dan atas *Span Girder* P3-P4 Proyek Jalan Tol Kediri-Tulungagung (Akses Bandara Dhoho) Seksi 2.

## Fitur Utama
- **Dashboard BIM 8D (Power BI):** Visualisasi interaktif 4 halaman (Ringkasan, Model 8D, Simulasi 4D, Validasi 100%) terhubung dengan Autodesk Data Exchange 3D Viewer dan 5 dokumen JSA proyek.
- **Info Lapangan Live:** Data cuaca *real-time* dari Open-Meteo API (Bandara Dhoho Kediri), grafik kecepatan angin per jam terhadap batas aman **8,0 m/s** (JSA WMS-0005 Rev. 04), serta pencatatan **Kondisi lalu lintas kendaraan**, **Kondisi area kerja**, **Catatan lapangan** (lengkap dengan tanggal & waktu), dan **Keputusan kerja** yang terproteksi password HSE dan tersinkronisasi melalui Google Sheets.

## Mode tampilan

Di menu **Mode**, pilih **Otomatis**, **Mobile**, atau **Desktop**. Browser mengingat pilihan ini. Kembali ke **Otomatis** agar laporan mengikuti ukuran layar.

- **Otomatis** membuka laporan mobile hingga lebar 820 piksel, juga pada ponsel layar sentuh mendatar hingga 960 × 500 piksel. Layar lain memakai laporan desktop.
- **Mobile** memakai laporan potret dari `POWERBI_MOBILE_EMBED_URL`. Geser di dalam laporan untuk membaca bagian bawah. Di ponsel, buka **Info Lapangan** untuk mengakses **Mode Edit HSE**.
- **Desktop** memakai laporan dari `POWERBI_EMBED_URL`. Pada layar kecil, putar ponsel ke posisi mendatar agar grafik lebih besar.

Kedua URL berada di `config.js`. Pergantian laporan memuat ulang Power BI sehingga pilihan filter di laporan sebelumnya bisa hilang.

## Akses Website
https://ivanzl887.github.io/bim8d-k3-tolkediri/
