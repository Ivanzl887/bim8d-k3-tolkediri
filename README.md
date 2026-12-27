# Sistem Informasi K3 - BIM 8D (Tol Kediri-Tulungagung Seksi 2)

Portal website interaktif Sistem Informasi Keselamatan dan Kesehatan Kerja (K3) berbasis **BIM 8D** untuk segmen struktur bawah dan atas *Span Girder* P3-P4 Proyek Jalan Tol Kediri-Tulungagung (Akses Bandara Dhoho) Seksi 2.

## Fitur Utama
- **Dashboard BIM 8D (Power BI):** Visualisasi interaktif 4 halaman (Ringkasan, Model 8D, Simulasi 4D, Validasi 100%) terhubung dengan Autodesk Data Exchange 3D Viewer dan 5 dokumen JSA proyek.
- **Info Lapangan Live:** Data cuaca *real-time* dari Open-Meteo API (Bandara Dhoho Kediri), grafik kecepatan angin per jam terhadap batas aman **8,0 m/s** (JSA WMS-0005 Rev. 04), serta pencatatan **Kondisi lalu lintas kendaraan**, **Kondisi area kerja**, **Catatan lapangan** (lengkap dengan tanggal & waktu), dan **Keputusan kerja** yang terproteksi password HSE dan tersinkronisasi melalui Google Sheets.

## Prakiraan dan kondisi saat ini

Di **Info Lapangan**, gunakan tombol sebelumnya dan berikutnya pada **Prakiraan cuaca 24 jam ke depan**. Setiap halaman memuat enam jam, mulai dari jam penuh berikutnya menurut WIB. Setiap jam menampilkan tanggal, suhu, kondisi cuaca, peluang hujan, curah hujan dan kecepatan angin. Sumber data adalah [Open-Meteo](https://open-meteo.com/en/docs) untuk koordinat proyek di sekitar Bandara Dhoho Kediri.

Portal meminta pembaruan setiap 15 menit saat halaman aktif. Pilih **Muat Ulang** untuk meminta pembaruan secara manual. Tanda "-" berarti nilai tidak tersedia. Grafik angin tetap menampilkan jam kerja hari ini, pukul 06.00 sampai 18.00 WIB. Gunakan tombol di bawah grafik untuk membaca satu jam secara tepat.

Prakiraan 24 jam hanya untuk informasi. Perhitungan otomatis menggunakan kondisi saat ini dan checklist. Saat cuaca gagal dimuat, tidak lengkap atau berumur 30 menit atau lebih, portal tidak memberikan persetujuan otomatis. Pilihan manual pengawas HSE ditandai terpisah.

## Mode tampilan

Di menu **Mode**, pilih **Otomatis**, **Mobile**, atau **Desktop**. Browser mengingat pilihan ini. Kembali ke **Otomatis** agar laporan mengikuti ukuran layar.

- **Otomatis** membuka laporan mobile potret pada layar hingga lebar 600 piksel (ponsel potret). Pada tablet, ponsel mendatar (lebar di atas 600 piksel), dan laptop, laporan memakai versi desktop 16:9 agar grafik dan model 3D lebih lega.
- **Mobile** memakai laporan potret dari `POWERBI_MOBILE_EMBED_URL` dengan lebar terbatasi hingga 430 piksel agar tidak mengalami pembesaran berlebih. Geser di dalam laporan untuk membaca bagian bawah. Di ponsel, buka **Info Lapangan** untuk mengakses **Mode Edit HSE**.
- **Desktop** memakai laporan dari `POWERBI_EMBED_URL`. Pada layar kecil, putar ponsel ke posisi mendatar agar grafik lebih besar.

Kedua URL berada di `config.js`. Pergantian laporan memuat ulang Power BI sehingga pilihan filter di laporan sebelumnya bisa hilang.

Jika laporan tidak terbuka, pilih tombol **?** di samping menu mode untuk memuat ulang Power BI, membuka laporan aktif di tab baru, atau membuka **Panduan Penggunaan Website**.

## Panduan penggunaan website

Pilih tombol **Panduan** di bilah atas (atau tombol **?** pada tampilan Dashboard ponsel) untuk membuka dialog **Panduan Penggunaan Website** (`Modul_Panduan_Interaktif_Website_BIM8D_K3_v25b.pdf`, 17 halaman):

- **Unduh PDF** menyimpan salinan modul panduan langsung ke perangkat.
- **Buka di Tab Baru** membuka PDF di pembaca bawaan browser (disarankan untuk ponsel dan tablet).
- **Daftar Isi 17 Halaman** dan **Pratinjau PDF** pada layar desktop (`> 900px`) memungkinkan perpindahan langsung antarbab tanpa meninggalkan portal.

Lokasi berkas panduan diatur melalui `GUIDE_PDF_URL` dan `GUIDE_PDF_FILENAME` di `config.js`.

## Akses Website
https://ivanzl887.github.io/bim8d-k3-tolkediri/
