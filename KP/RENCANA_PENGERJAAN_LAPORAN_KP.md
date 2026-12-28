# RENCANA PENGERJAAN LAPORAN KERJA PRAKTIK (KP)

**Usulan Judul Laporan KP:**  
> **RANCANG BANGUN SISTEM INFORMASI MANAJEMEN WAKAF DAN INFAQ BERBASIS WEB PADA YAYASAN WAKAF ISLAM AL-FIKRI RIAU**  
*(Alternatif Judul jika ingin menonjolkan transparansi/payment gateway: "Rancang Bangun Sistem Informasi Pengelolaan dan Transparansi Dana Wakaf Berbasis Web Terintegrasi Payment Gateway pada Yayasan Wakaf Islam Al-Fikri Riau")*

**Program Studi / Fakultas / Universitas:**  
Program Studi Sistem Informasi, Fakultas Ilmu Komputer, Universitas Muhammadiyah Riau (UMRI)

**Instansi Tempat KP:**  
Yayasan Wakaf Islam Al-Fikri Riau (Badan Wakaf Al-Fikri) — Jl. Taman Karya, Tuah Karya, Kec. Tampan (Tuah Madani), Kota Pekanbaru, Riau 28291 (SK Kemenkumham No. AHU-0018150.AH.01.04.Tahun 2022)

**Pedoman Acuan Utama:**  
1. `KP/Referensi/BUKU PEDOMAN KP PRODI SI.pdf.md` (Buku Pedoman Kerja Praktik Program Studi Sistem Informasi Fakultas Ilmu Komputer UMRI)
2. `KP/skills/00-INDEX.md` s/d `KP/skills/12-penamaan-file-referensi.md` (khususnya `11-humanize-penelitian.md` untuk gaya bahasa akademik natural & anti-AI)
3. Contoh laporan KP lulusan Prodi SI UMRI di `KP/Referensi/` (`Laporan KP Sabana Coffee.pdf`, `LAPORAN KP YULIA SYAFITRI.pdf`, dan `LAPORAN KP DEALOVA ZEVANYA.pdf`)

---

## 1. Sistematika dan Susunan Laporan (Awal hingga Akhir)

Mengacu penuh pada **Bab IV Buku Pedoman KP Prodi Sistem Informasi Fasilkom UMRI**, laporan Kerja Praktik disusun dengan sistematika resmi sebagai berikut (total isi Bab I s/d Bab V minimal **40 halaman**):

### A. Bagian Pendahuluan (Halaman Romawi Kecil: `i, ii, iii, ...`)
1. **Halaman Sampul Depan (*Cover*)** — Judul KP, Logo UMRI (berwarna, diameter $\pm 4\text{ cm}$), Nama & NIM Mahasiswa, Nama Program Studi, Fakultas, Universitas, dan Tahun.
2. **Halaman Judul Dalam** — Isi sama dengan sampul depan, dicetak di atas kertas HVS putih A4.
3. **Halaman Persetujuan Pembimbing** — Ditandatangani oleh Dosen Pembimbing dan diketahui oleh Ketua Program Studi Sistem Informasi.
4. **Halaman Pengesahan Penguji** — Ditandatangani oleh Tim Penguji, Dosen Pembimbing, dan Dekan Fakultas Ilmu Komputer.
5. **Halaman Pernyataan Keaslian Laporan KP** — Pernyataan bebas plagiarisme bermeterai.
6. **Kata Pengantar** — Ucapan syukur dan terima kasih kepada pihak kampus (Rektor, Dekan, Kaprodi, Dosen Pembimbing) serta pihak instansi (Ketua/Pengurus Yayasan Wakaf Islam Al-Fikri Riau dan Pembimbing Lapangan).
7. **Abstrak** — Maksimal 1 halaman, spasi 1, terdiri dari 3–4 paragraf ringkas (latar belakang & tujuan, metode pengembangan & *tools*, hasil implementasi & nilai pengujian Blackbox/UAT, serta kata kunci maksimal 5 kata).
8. **Daftar Isi**
9. **Daftar Tabel**
10. **Daftar Gambar**
11. **Daftar Lampiran**

### B. Bagian Isi (Halaman Angka Arab: `1, 2, 3, ...` — Minimal 40 Halaman)
* **BAB I PENDAHULUAN**
  * `1.1` Latar Belakang
  * `1.2` Identifikasi Masalah
  * `1.3` Batasan Masalah
  * `1.4` Rumusan Masalah
  * `1.5` Tujuan Kerja Praktik
  * `1.6` Manfaat Kerja Praktik (`1.6.1` Bagi Mahasiswa, `1.6.2` Bagi Perguruan Tinggi, `1.6.3` Bagi Instansi/Yayasan Wakaf Islam Al-Fikri Riau)
  * `1.7` Sistematika Penulisan
* **BAB II TINJAUAN PUSTAKA** *(Mengikuti struktur Buku Pedoman KP terbaru & `Laporan KP Sabana Coffee.pdf`)*
  * `2.1` Penelitian Terdahulu *(Tabel perbandingan & sintesis minimal 5 jurnal relevan)*
  * `2.2` Landasan Teori *(Konsep Sistem Informasi, Wakaf Uang & Infaq Digital, Transparansi & Akuntabilitas Wakaf, E-Sertifikat & QR Code, Arsitektur SPA, PHP 8 & Framework Laravel 13, Inertia.js & React 19, Tailwind CSS, Payment Gateway Midtrans, Role-Based Access Control, Basis Data MySQL, UML, Blackbox Testing, dan User Acceptance Testing)*
* **BAB III METODE KERJA PRAKTIK**
  * `3.1` Gambaran Umum Instansi (`3.1.1` Profil dan Sejarah Yayasan Wakaf Islam Al-Fikri Riau, `3.1.2` Visi dan Misi Instansi, `3.1.3` Struktur Organisasi dan Tugas Pokok, `3.1.4` Lokasi Instansi)
  * `3.2` Waktu dan Tempat Pelaksanaan Kerja Praktik *(Termasuk tabel rincian kegiatan mingguan)*
  * `3.3` Metode Pengumpulan Data *(Observasi, Wawancara, Studi Pustaka)*
  * `3.4` Metode Pengembangan Sistem *(Metode SDLC Waterfall / Prototype beserta diagram alir tahapan yang dikerjakan)*
* **BAB IV HASIL DAN PEMBAHASAN**
  * `4.1` Analisis Sistem
    * `4.1.1` Analisis Sistem yang Sedang Berjalan (*As-Is Activity Diagram*)
    * `4.1.2` Analisis Sistem Usulan (*To-Be Activity Diagram*)
    * `4.1.3` Analisis Kebutuhan Fungsional dan Non-Fungsional (beserta *Spesifikasi Kebutuhan Perangkat Keras & Perangkat Lunak*)
  * `4.2` Perancangan Sistem
    * `4.2.1` Perancangan Proses dengan UML (*Use Case Diagram*, *Skenario Use Case*, *Activity Diagram* per fitur utama, *Sequence Diagram*)
    * `4.2.2` Perancangan Basis Data (*Class Diagram* / *Entity Relationship Diagram* dan *Struktur Tabel Database* untuk 14 tabel inti aplikasi)
    * `4.2.3` Perancangan Antarmuka (*Wireframe / Mockup*)
  * `4.3` Implementasi Sistem *(Tangkapan layar dan penjelasan teknis alur fitur dari sisi Publik/Wakif hingga Panel Admin Yayasan)*
  * `4.4` Pengujian Sistem
    * `4.4.1` Pengujian Fungsional (*Black-Box Testing* untuk seluruh modul Publik, Wakif, dan Admin)
    * `4.4.2` Pengujian Penerimaan Pengguna (*User Acceptance Testing / UAT* dengan perhitungan Skala Likert 1–5)
* **BAB V PENUTUP**
  * `5.1` Kesimpulan *(Menjawab Rumusan Masalah secara presisi 1-banding-1)*
  * `5.2` Saran *(Saran operasional bagi Yayasan dan saran pengembangan sistem selanjutnya)*

### C. Bagian Akhir
* **DAFTAR PUSTAKA** *(Menggunakan standar **IEEE** `[1]`, `[2]`, dst. sesuai Buku Pedoman KP Prodi SI UMRI hal. 14 & 21)*
* **LAMPIRAN**
  * Lampiran 1: Surat Permohonan dan Surat Balasan Kerja Praktik dari Yayasan Wakaf Islam Al-Fikri Riau
  * Lampiran 2: Lembar Kegiatan Harian (*Logbook*) Kerja Praktik
  * Lampiran 3: Lembar Penilaian Pembimbing Lapangan & Dosen Pembimbing
  * Lampiran 4: Lembar Kuesioner *User Acceptance Testing* (UAT)
  * Lampiran 5: Dokumentasi Kegiatan Kerja Praktik di Yayasan Wakaf Islam Al-Fikri Riau

---

## 2. Matriks Keselarasan Laporan (Alignment Matrix)

Sesuai kaidah pada `KP/skills/01-bab1-pendahuluan.md` dan `KP/skills/05-bab5-penutup.md`, benang merah dari Bab I hingga Bab V dikunci dengan matriks keselarasan berikut (100% didasarkan pada fitur nyata di codebase `waqaf-yayasan-alfikririau`):

| No | Identifikasi Masalah (`1.2`) | Rumusan Masalah (`1.4`) | Tujuan KP (`1.5`) | Pembahasan & Implementasi Sistem (`Bab IV`) | Kesimpulan (`5.1`) |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | Publikasi program wakaf dan infaq (seperti pembangunan gedung sekolah/asrama dan pembebasan lahan) masih terbatas pada media konvensional dan grup pesan singkat, sementara proses donasi mengharuskan konfirmasi bukti transfer manual melalui WhatsApp sehingga kurang praktis bagi wakif. | Bagaimana merancang dan membangun sistem informasi manajemen wakaf dan infaq berbasis web pada Yayasan Wakaf Islam Al-Fikri Riau yang memudahkan masyarakat dalam mengakses informasi program serta menyalurkan donasi secara daring? | Merancang dan membangun sistem informasi manajemen wakaf dan infaq berbasis web yang mengintegrasikan katalog program wakaf/infaq, artikel kegiatan, serta pembayaran daring otomatis (*payment gateway* Midtrans QRIS/Virtual Account) maupun pencatatan donasi *offline* terstruktur. | Implementasi Portal Publik & Wakif berbasis **Laravel 13 + Inertia.js v3 + React 19**: Katalog Program, Formulir Donasi Wakaf & Infaq (`DonationController`), integrasi **Midtrans API & Webhook** (`MidtransService`), serta fitur **Klaim Donasi Tamu** ke akun Wakif. | Sistem informasi manajemen wakaf dan infaq berbasis web berhasil dibangun menggunakan *Framework* Laravel 13 dan React.js (Inertia.js) yang menyediakan katalog program terpusat, publikasi artikel, kanal pembayaran otomatis (Midtrans QRIS/VA), serta pencatatan donasi *offline*. |
| **2** | Pencatatan transaksi dana masuk, rekapitulasi penyaluran dana (*disbursement*), serta pembuatan tanda terima/sertifikat wakaf bagi donatur masih dilakukan secara manual menggunakan *spreadsheet*, sehingga rentan mengalami keterlambatan rekapitulasi, kesulitan pelacakan riwayat donasi, dan belum tersedianya media transparansi buku besar (*ledger*) yang dapat diakses langsung oleh publik. | Bagaimana menerapkan fitur transparansi buku besar (*public ledger*), penerbitan sertifikat wakaf digital ber-QR Code, serta pengelolaan administrasi berbasis hak akses (*role-based access control*) guna meningkatkan akuntabilitas pengelolaan dana wakaf? | Menerapkan fitur Buku Besar Transparansi Publik (*Public Ledger*), generator Sertifikat Wakaf & Infaq Digital dengan *QR Code*, serta panel administrasi multi-peran (*Super Admin*, *Admin Keuangan*, *Admin Konten*, *Auditor*, *Wakif*) yang dilengkapi fitur ekspor laporan keuangan (CSV/Excel). | Implementasi Buku Besar Transparansi Publik (rekapitulasi dana masuk `donations` vs penyaluran `disbursements`), generator **Sertifikat Digital HTML5 Canvas + QR Code** (`certificate-renderer.ts`) yang mengarah ke halaman detail transaksi `/donasi/{publicCode}`, dan Panel Admin berproteksi RBAC dengan fitur **Ekspor Laporan CSV/XLS** (`AdminPanelController`). | Fitur transparansi buku besar publik, sertifikat wakaf/infaq digital ber-QR Code, serta panel admin berbasis *Role-Based Access Control* (RBAC) berhasil diimplementasikan dan terbukti berfungsi 100% valid berdasarkan pengujian *Black-Box Testing* serta memperoleh kategori **"Sangat Baik"** pada pengujian *User Acceptance Testing* (UAT). |

---

## 3. Rencana Pembahasan Detail Setiap Bab dan Subbab

### BAB I: PENDAHULUAN
* **1.1 Latar Belakang:**
  * Peran strategis wakaf uang dan infaq dalam pembangunan fasilitas pendidikan dan pemberdayaan umat di Indonesia (mengutip UU No. 41 Tahun 2004 & jurnal `[1]`, `[8]`).
  * Pentingnya transparansi, akuntabilitas, dan kemudahan layanan digital dalam menjaga kepercayaan wakif (*public trust*) terhadap lembaga nazhir/yayasan (mengutip `[9]`, `[10]`).
  * Kondisi eksisting di **Yayasan Wakaf Islam Al-Fikri Riau (Badan Wakaf Al-Fikri)** di Pekanbaru: yayasan mengelola berbagai program strategis (pembangunan ruang kelas/asrama santri, pembebasan lahan wakaf, wakaf Al-Qur'an, dan infaq operasional/pendidikan), namun penyampaian informasi progres capaian dana, konfirmasi bukti transfer, rekapitulasi buku kas, hingga penerbitan sertifikat wakaf masih dilakukan secara semi-manual (melalui WhatsApp dan pencatatan *spreadsheet* terpisah) yang sejalan dengan temuan masalah pada penelitian `[3]`, `[4]`.
  * Solusi yang ditawarkan melalui Kerja Praktik: rancang bangun Sistem Informasi Manajemen Wakaf dan Infaq berbasis web dengan arsitektur *Single Page Application* (Laravel 13, Inertia.js, React 19), terintegrasi *payment gateway* Midtrans, Buku Besar Transparansi Publik, dan Sertifikat Wakaf Digital ber-QR Code.
* **1.2 Identifikasi Masalah:** (4 poin masalah nyata di lapangan terkait publikasi program, konfirmasi pembayaran manual, belum adanya halaman buku besar transparansi publik & sertifikat digital otomatis, serta rekapitulasi laporan pengurus).
* **1.3 Batasan Masalah:** Membatasi ruang lingkup sesuai kode aplikasi yang nyata: mencakup modul publik (beranda, program wakaf, kalkulator wakaf, berita/artikel, buku besar transparansi, pemindaian QR menuju halaman status transaksi `/donasi/{publicCode}`), modul transaksi donasi (wakaf program & infaq umum via Midtrans QRIS/VA serta pencatatan donasi *offline* oleh admin), modul dasbor wakif (riwayat transaksi, unduh sertifikat digital PNG, klaim donasi tamu), serta modul dasbor admin (kelola program, pencatatan donasi offline/kelola status donasi & ekspor CSV/XLS, pencatatan penyaluran dana/`disbursements`, CMS artikel, rekening bank, pengaturan situs, dan pengguna).
* **1.4 Rumusan Masalah:** 2 pertanyaan fokus sesuai Matriks Keselarasan di atas.
* **1.5 Tujuan Kerja Praktik:** 2 poin tujuan yang berkorespondensi langsung dengan Rumusan Masalah.
* **1.6 Manfaat Kerja Praktik:** Bagi Mahasiswa, Bagi Universitas Muhammadiyah Riau, dan Bagi Yayasan Wakaf Islam Al-Fikri Riau.
* **1.7 Sistematika Penulisan:** Uraian ringkas isi Bab I sampai Bab V.

### BAB II: TINJAUAN PUSTAKA
* **2.1 Penelitian Terdahulu:**
  * Mengulas secara mendalam 6 penelitian terdahulu yang sangat relevan: **Pramesti & Persada (2022) `[1]`**, **Putri dkk. (2026) `[3]`**, **Langkerin dkk. (2026) `[4]`**, **Junaidi (2025) `[5]`**, **Anggara dkk. (2026) `[7]`**, dan **Pratama dkk. (2024) `[17]`**.
  * Menyajikan **Tabel Perbandingan Penelitian Terdahulu** (Penulis/Tahun, Judul, Metode/Teknologi, Hasil, serta Perbedaan/Kebaruan pada sistem Yayasan Wakaf Islam Al-Fikri Riau seperti adanya Buku Besar Transparansi dua arah pemasukan-penyaluran, klaim donasi tamu terverifikasi, dan sertifikat digital ber-QR Code).
* **2.2 Landasan Teori:**
  * `2.2.1` Konsep Sistem Informasi dan Sistem Informasi Manajemen (`[17]`, `[18]`)
  * `2.2.2` Wakaf Uang, Infaq, serta Prinsip Transparansi dan Akuntabilitas Pengelolaan Wakaf (`[1]`, `[2]`, `[8]`, `[9]`, `[10]`)
  * `2.2.3` Sertifikat Elektronik (*E-Sertifikat*) dan Verifikasi *Quick Response Code* (QR Code) (`[11]`, `[12]`)
  * `2.2.4` Arsitektur *Single Page Application* (SPA) dengan Laravel, Inertia.js, dan React.js (`[15]`, `[16]`, `[18]`)
  * `2.2.5` Perancangan Antarmuka dengan Tailwind CSS (`[19]`)
  * `2.2.6` *Payment Gateway* Midtrans dan Mekanisme *Webhook* (`[5]`, `[6]`, `[7]`)
  * `2.2.7` Keamanan *Role-Based Access Control* (RBAC) (`[13]`, `[14]`)
  * `2.2.8` Basis Data Relasional dan MySQL (`[20]`)
  * `2.2.9` Pemodelan Sistem *Unified Modeling Language* (UML) (`[2]`, `[18]`)
  * `2.2.10` Pengujian Perangkat Lunak: *Black-Box Testing* dan *User Acceptance Testing* (UAT) (`[18]`, `[21]`)

### BAB III: METODE KERJA PRAKTIK
* **3.1 Gambaran Umum Instansi:**
  * Sejarah pendirian Yayasan Wakaf Islam Al-Fikri Riau (Badan Wakaf Al-Fikri) Pekanbaru, legalitas SK Kemenkumham No. AHU-0018150.AH.01.04.Tahun 2022, fokus pengelolaan wakaf pendidikan & sosial keagamaan.
  * Visi dan Misi Yayasan.
  * Struktur Organisasi Yayasan dan deskripsi tugas (*job description*) masing-masing bagian (Pembina, Pengawas, Ketua Yayasan, Sekretaris, Bendahara/Keuangan, Divisi Program & Humas).
* **3.2 Waktu dan Tempat Pelaksanaan Kerja Praktik:**
  * Lokasi KP (Jl. Taman Karya, Tuah Karya, Pekanbaru) dan Tabel Jadwal Kegiatan KP dari minggu pertama hingga minggu terakhir.
* **3.3 Metode Pengumpulan Data:**
  * *Observasi* langsung terhadap alur penerimaan donasi wakaf/infaq dan pencatatan laporan di yayasan.
  * *Wawancara* dengan pengurus/bendahara yayasan mengenai kendala konfirmasi bukti transfer, rekapitulasi buku kas, dan kebutuhan publikasi program.
  * *Studi Pustaka* melalui 21 literatur jurnal ilmiah dan dokumentasi resmi.
* **3.4 Metode Pengembangan Sistem:**
  * Menjelaskan tahapan pengembangan perangkat lunak yang ditempuh mulai dari: (1) Analisis Kebutuhan (*Requirement Analysis*), (2) Perancangan Sistem & Antarmuka (*System & UI Design*), (3) Implementasi Kode Program (*Coding/Implementation*), (4) Pengujian Sistem (*Black-Box & UAT*), hingga (5) Penerapan & Pemeliharaan (*Deployment*).

### BAB IV: HASIL DAN PEMBAHASAN
* **4.1 Analisis Sistem:**
  * **Sistem Berjalan (*As-Is*):** Alur manual di mana calon wakif melihat poster/pesan broadcast, mentransfer ke rekening yayasan, mengirim foto struk via WhatsApp ke admin, lalu bendahara mencatat manual ke buku kas/Excel dan membuat tanda terima secara manual.
  * **Sistem Usulan (*To-Be*):** Alur terotomatisasi melalui portal web Yayasan Wakaf Islam Al-Fikri Riau (baik menggunakan pembayaran instan Midtrans QRIS/VA yang diperbarui otomatis via *Webhook* maupun *polling* status transaksi, serta pencatatan donasi *offline* oleh Admin Keuangan, yang langsung memperbarui progres dana program, Buku Besar Transparansi Publik, dan menyediakan Sertifikat Digital ber-QR Code).
  * **Kebutuhan Fungsional & Non-Fungsional** untuk pengunjung publik serta 5 peran pengguna terdaftar: **Super Admin**, **Admin Keuangan**, **Admin Konten**, **Auditor**, dan **Wakif / Donatur**.
* **4.2 Perancangan Sistem:**
  * **Diagram UML:**
    1. *Use Case Diagram* (mencakup seluruh aktor: Publik/Tamu, Wakif, Administrator sesuai peran RBAC, dan Payment Gateway Midtrans) + Tabel Deskripsi/Skenario masing-masing *Use Case*.
    2. *Activity Diagram* (Donasi Wakaf/Infaq via Midtrans, Pencatatan Donasi Offline & Kelola Status oleh Admin Keuangan, Klaim Donasi Tamu, Unduh & Pemindaian QR Sertifikat Wakaf, Kelola Program, serta Pencatatan Penyaluran Dana & Buku Besar Transparansi).
    3. *Sequence Diagram* untuk proses inti (Checkout Donasi & Callback Webhook Midtrans, Pencatatan/Pembaruan Status Donasi Admin, serta Klaim Donasi Tamu).
  * **Perancangan Basis Data:**
    * *Entity Relationship Diagram (ERD)* / *Class Diagram* dan **Tabel Kamus Data** sesuai skema tabel migrasi asli di codebase (`users`, `program_categories`, `programs`, `program_packages`, `program_updates`, `donations`, `disbursements`, `disbursement_proofs`, `official_bank_accounts`, `banners`, `faqs`, `contact_messages`, `foundation_settings`, `audit_logs`, serta `passkeys`).
* **4.3 Implementasi Sistem:**
  * Spesifikasi lingkungan pengembangan (PHP 8.4/8.5, Laravel 13, React 19, Inertia.js v3, Tailwind CSS v4, MySQL, Midtrans API).
  * Pembahasan antarmuka dan fungsionalitas nyata beserta tangkapan layar aplikasi:
    1. Halaman Beranda (*Landing Page*), Kalkulator Wakaf, dan Statistik Penghimpunan.
    2. Halaman Katalog & Detail Program Wakaf (beserta tab Donatur & tab Riwayat Penyaluran Dana).
    3. Halaman Formulir Donasi Wakaf & Infaq Umum (Integrasi Pembayaran Midtrans QRIS/VA & Pilihan Nominal/Program).
    4. Halaman Status Pembayaran (`/donasi/{publicCode}`), Unduh Sertifikat Wakaf / Apresiasi Infaq Digital (HTML5 Canvas + QR Code yang menautkan balik ke `/donasi/{publicCode}`).
    5. Halaman Buku Besar Transparansi Publik yang menampilkan mutasi dana masuk dan penyaluran dana secara terbuka.
    6. Halaman Autentikasi, Dasbor Wakif, dan Fitur Klaim Donasi Tamu ke Akun Wakif.
    7. Halaman Panel Admin: Ringkasan Analitik, Manajemen Program Wakaf, Pencatatan Donasi Offline/Kelola Status & Ekspor Laporan CSV/XLS, Manajemen Penyaluran Dana (*Disbursements*), Manajemen Kabar Program (*Program Updates*), Banner & FAQ, Rekening Bank, Pengaturan Situs, Audit Log, dan Manajemen Pengguna.
* **4.4 Pengujian Sistem:**
  * **4.4.1 Pengujian Black-Box:** Tabel pengujian skenario fungsional untuk seluruh modul (Autentikasi & RBAC, Katalog & Checkout Donasi Midtrans, Pencatatan Donasi Offline & Kelola Status, Klaim Donasi Tamu, Generator Sertifikat & Pemindaian QR ke Halaman Transaksi, Buku Besar Transparansi, serta CRUD & Ekspor Laporan Admin).
  * **4.4.2 Pengujian User Acceptance Testing (UAT):** Kuesioner Skala Likert 1–5 yang dihitung menggunakan rumus rata-rata (*Mean*) dan Persentase Kelayakan mengacu pada jurnal **Aliyah dkk. (2025) `[21]`**.

### BAB V: PENUTUP
* **5.1 Kesimpulan:** Menjawab kedua rumusan masalah secara lugas, padat, dan merujuk pada bukti implementasi serta hasil pengujian di Bab IV.
* **5.2 Saran:** Rekomendasi pengembangan ke depan (seperti integrasi pengingat atau notifikasi status donasi otomatis melalui layanan pesan WhatsApp Gateway/Email serta pengembangan aplikasi *mobile* atau fitur wakaf berjangka/*auto-debit*).

---

## 4. Pemetaan Kebutuhan Referensi Ilmiah per Bab (21 Jurnal PDF Terverifikasi)

Seluruh **21 file PDF jurnal ilmiah** telah diunduh, diperiksa isinya halaman demi halaman, diganti namanya sesuai standar `KP/skills/12-penamaan-file-referensi.md`, dan disimpan di folder `KP/referensi/pdf/`. Berikut pemetaan penggunaannya di dalam laporan:

| Bagian / Topik Pembahasan | Referensi Jurnal yang Digunakan (Kode IEEE & Penulis) |
| :--- | :--- |
| **Bab I — Konteks Wakaf Uang & Digitalisasi ZISWAF** | `[1]` Pramesti & Persada (2022); `[3]` Putri dkk. (2026); `[8]` Yumarni dkk. (2025); `[10]` Arief dkk. (2026) |
| **Bab I — Masalah Pencatatan Manual & Kebutuhan Transparansi** | `[4]` Langkerin dkk. (2026); `[5]` Junaidi (2025); `[7]` Anggara dkk. (2026); `[9]` Lubis & Syam (2025) |
| **Bab II — Tabel Penelitian Terdahulu (6 Jurnal Utama)** | `[1]` Pramesti & Persada (2022); `[3]` Putri dkk. (2026); `[4]` Langkerin dkk. (2026); `[5]` Junaidi (2025); `[7]` Anggara dkk. (2026); `[17]` Pratama dkk. (2024) |
| **Bab II — Teori Sistem Informasi & SIM** | `[17]` Pratama dkk. (2024); `[18]` Alfara (2023) |
| **Bab II — Teori Wakaf Uang, Infaq, Transparansi & Akuntabilitas** | `[2]` Syauki & Sukisno (2021); `[8]` Yumarni dkk. (2025); `[9]` Lubis & Syam (2025); `[10]` Arief dkk. (2026) |
| **Bab II — Teori E-Sertifikat & Verifikasi QR Code** | `[1]` Pramesti & Persada (2022); `[11]` Halim dkk. (2026); `[12]` Wulandari dkk. (2026) |
| **Bab II — Teori SPA, PHP, Laravel, Inertia.js, React.js & Tailwind CSS** | `[15]` Sadikin dkk. (2025); `[16]` Atifah dkk. (2024); `[18]` Alfara (2023); `[19]` Al Benz & Testiana (2025) |
| **Bab II — Teori Payment Gateway Midtrans & Webhook** | `[5]` Junaidi (2025); `[6]` Widyansyah dkk. (2024); `[7]` Anggara dkk. (2026) |
| **Bab II — Teori Role-Based Access Control (RBAC) & Buku Kas** | `[13]` Kurniyah (2026); `[14]` Romadhan & Mansur (2026) |
| **Bab II — Teori Basis Data MySQL & Pemodelan UML** | `[2]` Syauki & Sukisno (2021); `[18]` Alfara (2023); `[20]` Siregar dkk. (2024) |
| **Bab II & Bab III — Metode Pengembangan Sistem (Waterfall / Prototype)** | `[2]` Syauki & Sukisno (2021); `[4]` Langkerin dkk. (2026); `[18]` Alfara (2023) |
| **Bab II & Bab IV — Pengujian Black-Box & User Acceptance Testing (UAT)** | `[18]` Alfara (2023); `[21]` Aliyah dkk. (2025) |

---

## 5. Informasi & Dokumentasi Proyek yang Dibutuhkan dari Anda (Konfirmasi)

Agar laporan Kerja Praktik ini 100% akurat tanpa data fiktif, mohon konfirmasi atau lengkapi beberapa data administratif dan lapangan berikut sebelum kita mulai menulis **Bab I**:

1. **Identitas Mahasiswa & Pembimbing:**
   * Nama Lengkap & NIM Anda.
   * Nama Lengkap beserta Gelar & NIDN **Dosen Pembimbing KP**.
   * Nama Lengkap beserta Gelar (jika ada) & Jabatan **Pembimbing Lapangan** di Yayasan Wakaf Islam Al-Fikri Riau.
   * Nama Lengkap & NIDN **Ketua Program Studi Sistem Informasi** serta **Dekan Fakultas Ilmu Komputer UMRI** saat ini (untuk halaman persetujuan/pengesahan).
2. **Waktu Pelaksanaan KP:**
   * Tanggal mulai dan tanggal berakhirnya Kerja Praktik Anda di Yayasan Wakaf Islam Al-Fikri Riau (misalnya: *1 September 2025 s/d 31 Oktober 2025* atau rentang tanggal aktual Anda).
3. **Data Organisasi Yayasan Wakaf Islam Al-Fikri Riau (untuk Bab III):**
   * Apakah Anda memiliki dokumen/catatan mengenai **Struktur Organisasi resmi** (nama-nama Pembina, Pengawas, Ketua Yayasan, Sekretaris, Bendahara) dan rumusan **Visi & Misi** resmi Yayasan Wakaf Islam Al-Fikri Riau? *(Jika belum lengkap, sebagian informasi profil, sejarah, dan alamat sudah tersedia di dalam seeder/kode proyek ini dan dapat Anda lengkapi pada saat masuk ke Bab III).*
4. **Pilihan Metode Pengembangan Sistem (untuk Bab III):**
   * Dalam laporan KP Prodi SI UMRI, metode pengembangan perangkat lunak yang paling umum digunakan adalah **Metode Waterfall** (seperti pada *Laporan KP Sabana Coffee* & *Laporan KP Yulia Syafitri*) atau **Metode Prototyping**. Mana yang ingin Anda gunakan sebagai kerangka narasi di Bab III? *(Rekomendasi: **Metode Waterfall** karena tahapan Analisis $\rightarrow$ Desain $\rightarrow$ Implementasi $\rightarrow$ Pengujian sangat rapi dan pas dengan struktur Bab IV).*
5. **Data Pengujian UAT (untuk Bab IV nanti):**
   * Apakah Anda sudah menyebarkan kuesioner UAT kepada pengurus/donatur, atau kita siapkan instrumen pertanyaan kuesioner UAT terlebih dahulu saat memasuki Bab IV nanti?

---

## 6. Tahapan Pengerjaan Bertahap & Standar Kualitas

Sesuai instruksi Anda, penyusunan laporan dilakukan secara bertahap (**satu file Markdown & pemeriksaan tuntas untuk setiap bab**, baru kemudian dirakit menjadi dokumen Microsoft Word `.docx` berformat resmi Prodi SI UMRI):

| Tahap | Fokus Pengerjaan | File Keluaran | Target & Kriteria Selesai |
| :-: | :--- | :--- | :--- |
| **Tahap 1** *(Selesai)* | Studi Pedoman, Penyusunan Rencana Pengerjaan, serta Pencarian, Verifikasi, Pengunduhan & Penamaan 21 Jurnal Ilmiah PDF | `KP/RENCANA_PENGERJAAN_LAPORAN_KP.md`, `KP/referensi/registri.md`, dan 21 file PDF di `KP/referensi/pdf/` | Minimal 15 PDF jurnal kredibel terverifikasi fisik, dinamai sesuai `12-penamaan-file-referensi.md`, dan rencana kerja siap disetujui. **(21 PDF Terkumpul & Terverifikasi)** |
| **Tahap 2** | Penyusunan **BAB I PENDAHULUAN** | `KP/draft/BAB_I_PENDAHULUAN.md` | Mengikuti pola piramida terbalik, sitasi IEEE dari jurnal terverifikasi, lolos uji `11-humanize-penelitian.md`, dan disetujui oleh Anda. |
| **Tahap 3** | Penyusunan **BAB II TINJAUAN PUSTAKA** | `KP/draft/BAB_II_TINJAUAN_PUSTAKA.md` | Memuat Tabel & Sintesis Penelitian Terdahulu serta Landasan Teori lengkap dengan sitasi IEEE `[1]`–`[21]`, lolos uji humanisasi. |
| **Tahap 4** | Penyusunan **BAB III METODE KERJA PRAKTIK** | `KP/draft/BAB_III_METODE_KP.md` | Memuat Profil Instansi, Struktur Organisasi, Jadwal KP, Metode Pengumpulan Data, dan Metode SDLC beserta diagram alirnya. |
| **Tahap 5** | Penyusunan **BAB IV HASIL DAN PEMBAHASAN** | `KP/draft/BAB_IV_HASIL_DAN_PEMBAHASAN.md` | Memuat Analisis Sistem, Diagram UML (*Use Case, Activity, Sequence, ERD/Class*), Struktur Tabel Database, Penjelasan Implementasi Antarmuka, Tabel *Black-Box Testing*, dan Perhitungan UAT. |
| **Tahap 6** | Penyusunan **BAB V PENUTUP**, **Bagian Pendahuluan (Abstrak, Kata Pengantar, Halaman Pengesahan)**, & **Daftar Pustaka** | `KP/draft/BAB_V_PENUTUP.md` & `KP/draft/BAGIAN_AWAL_DAN_DAFTAR_PUSTAKA.md` | Kesimpulan menjawab Rumusan Masalah 1-banding-1, Saran aplikatif, serta Daftar Pustaka IEEE konsisten. |
| **Tahap 7** | Pembuatan & Pemformatan Dokumen Microsoft Word (`.docx`) | `KP/LAPORAN_KP_YAYASAN_ALFIKRI_RIAU.docx` | Diformat menggunakan `docx` skill sesuai Buku Pedoman KP Prodi SI UMRI: Kertas A4, Margin Kiri 4 cm / Atas-Kanan-Bawah 3 cm, Font *Times New Roman* 12pt, Spasi 2.0, Penomoran Halaman (`i, ii` di bawah tengah; Bab baru di bawah tengah; halaman isi lainnya di kanan atas), serta format Tabel & Gambar standar akademik. |
