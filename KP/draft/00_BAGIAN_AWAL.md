# BAGIAN PENDAHULUAN LAPORAN KERJA PRAKTEK (DRAFT BAB I – BAB III)

---

## 1. HALAMAN JUDUL (COVER)

**LAPORAN KERJA PRAKTEK**

**RANCANG BANGUN SISTEM INFORMASI MANAJEMEN WAKAF DAN INFAQ BERBASIS WEB**  
**( Studi Kasus : Yayasan Wakaf Islam Al-Fikri Riau )**

![Logo UMRI](../assets/logo-umri.png)

**Disusun Oleh :**  
**Syauqi Muhammad**  
**230402154**

**PROGRAM STUDI SISTEM INFORMASI**  
**FAKULTAS ILMU KOMPUTER**  
**UNIVERSITAS MUHAMMADIYAH RIAU**  
**PEKANBARU**  
**2026**

---

## 2. KATA PENGANTAR (`ii` – `iii`)

**KATA PENGANTAR**

*Assalamualaikum Warahmatullahi Wabarakatuh*

Puji dan syukur penulis panjatkan ke hadirat Allah SWT yang telah melimpahkan rahmat, taufik, dan hidayah-Nya sehingga penulis dapat menyelesaikan pelaksanaan Kerja Praktek sekaligus menyusun laporan dengan judul **“RANCANG BANGUN SISTEM INFORMASI MANAJEMEN WAKAF DAN INFAQ BERBASIS WEB (STUDI KASUS: YAYASAN WAKAF ISLAM AL-FIKRI RIAU)”**. Laporan ini disusun sebagai salah satu syarat akademik untuk menyelesaikan mata kuliah Kerja Praktek pada Program Studi Sistem Informasi, Fakultas Ilmu Komputer, Universitas Muhammadiyah Riau. Dalam pelaksanaan Kerja Praktek dan penyusunan laporan ini, penulis banyak menerima bantuan, arahan, serta bimbingan dari berbagai pihak. Oleh karena itu, penulis mengucapkan terima kasih kepada:

1. Bapak Dr. H. Saidul Amin, M.A., selaku Rektor Universitas Muhammadiyah Riau.
2. Bapak Assoc. Prof. Soni, S.Kom., M.Kom., Ph.D., selaku Dekan Fakultas Ilmu Komputer Universitas Muhammadiyah Riau.
3. Bapak Edo Arribe, S.Kom., MMSI, selaku Ketua Program Studi Sistem Informasi Fakultas Ilmu Komputer Universitas Muhammadiyah Riau.
4. Bapak/Ibu `[Nama Dosen Pembimbing, Gelar]`, selaku Dosen Pembimbing Kerja Praktek yang telah memberikan bimbingan, arahan, serta masukan selama kegiatan Kerja Praktek dan penyusunan laporan ini dilaksanakan.
5. Bapak/Ibu `[Nama Pembimbing Lapangan, Gelar]`, selaku Pembimbing Lapangan beserta seluruh pengurus Yayasan Wakaf Islam Al-Fikri Riau yang telah mengizinkan dan membimbing pelaksanaan Kerja Praktek ini.
6. Seluruh Dosen Program Studi Sistem Informasi Fakultas Ilmu Komputer Universitas Muhammadiyah Riau yang telah memberikan ilmu pengetahuan dan bantuan selama perkuliahan.
7. Staf Tata Usaha Fakultas Ilmu Komputer Universitas Muhammadiyah Riau yang telah membantu kelancaran administrasi selama pelaksanaan Kerja Praktek ini.
8. Kedua orang tua, keluarga, serta rekan-rekan seperjuangan yang telah memberikan doa, dukungan moral, dan motivasi sehingga Kerja Praktek ini dapat dilaksanakan dengan baik dan lancar.

Semoga segala bantuan dan amal baik yang telah diberikan mendapat balasan yang berlipat ganda dari Allah SWT. Penulis menyadari bahwa laporan Kerja Praktek ini masih memiliki keterbatasan dan jauh dari sempurna. Oleh karena itu, kritik dan saran yang membangun sangat penulis harapkan demi penyempurnaan laporan ini ke depannya. Semoga laporan dan sistem informasi yang dibangun dapat memberikan manfaat bagi Yayasan Wakaf Islam Al-Fikri Riau serta seluruh pihak yang berkepentingan.

Pekanbaru, 31 Desember 2026

**Syauqi Muhammad**  
**230402154**

---

## 3. DAFTAR ISI (`iv` – `vi`)

> **Catatan:** Pada dokumen Word (`LAPORAN_KP_SYAUQI_MUHAMMAD_230402154_BAB_I_II_III_IV_V.docx`), bagian **DAFTAR ISI**, **DAFTAR TABEL**, dan **DAFTAR GAMBAR** dibuat menggunakan fitur otomatis **Automatic Table of Contents** (`TOC \o "1-3" \h \z \u`) dan **Automatic Table of Figures** (`TOC \h \z \c "Tabel 4."`, `TOC \h \z \c "Gambar 3."`, `TOC \h \z \c "Gambar 4."`) bawaan Microsoft Word serta diperbarui otomatis melalui *Microsoft Word Engine*.

**DAFTAR ISI**

* **KATA PENGANTAR** (`ii`)
* **DAFTAR TABEL** (`vii`)
* **DAFTAR GAMBAR** (`ix`)
* **BAB I PENDAHULUAN** (`1`)
  * `1.1.` Latar Belakang (`1`)
  * `1.2.` Identifikasi Masalah (`5`)
  * `1.3.` Batasan Masalah (`6`)
  * `1.4.` Rumusan Masalah (`7`)
  * `1.5.` Manfaat Kerja Praktek (`8`)
* **BAB II GAMBARAN UMUM INSTANSI** (`10`)
  * `2.1.` Sejarah Perusahaan/Instansi (`10`)
  * `2.2.` Bidang Usaha (`12`)
  * `2.3.` Struktur Organisasi (`15`)
  * `2.4.` Landasan Teori (`20`)
    * `2.4.1.` Sistem (`20`)
    * `2.4.2.` Informasi (`21`)
    * `2.4.3.` Sistem Informasi dan Sistem Informasi Manajemen (`21`)
    * `2.4.4.` Wakaf Uang, Infaq, dan Transparansi Pengelolaan Wakaf (`22`)
    * `2.4.5.` Sertifikat Elektronik (*E-Sertifikat*) dan *Quick Response Code* (*QR Code*) (`23`)
    * `2.4.6.` *Website* dan Arsitektur *Single Page Application* (SPA) (`24`)
    * `2.4.7.` Bahasa Pemrograman PHP dan *Framework* Laravel (`25`)
    * `2.4.8.` Pustaka Inertia.js dan React.js (`26`)
    * `2.4.9.` Tailwind CSS (`27`)
    * `2.4.10.` *Payment Gateway* Midtrans dan *Webhook* (`27`)
    * `2.4.11.` *Role-Based Access Control* (RBAC) (`28`)
    * `2.4.12.` Basis Data Relasional dan MySQL (`29`)
    * `2.4.13.` *Unified Modeling Language* (UML) (`30`)
    * `2.4.14.` Pengujian Sistem (*Black-Box Testing* dan *User Acceptance Testing*) (`31`)
* **BAB III METODE KERJA PRAKTEK** (`33`)
  * `3.1.` Waktu dan Tempat Kerja Praktek (`33`)
  * `3.2.` Diagram Alir Metode Pelaksanaan Kerja Praktek (`34`)
  * `3.3.` Tahap-Tahap Pelaksanaan Kerja Praktek (`35`)
    * `3.3.1.` Tahap Identifikasi Masalah (`35`)
    * `3.3.2.` Tahap Pengumpulan Data (`37`)
    * `3.3.3.` Tahap Pengembangan Sistem Informasi (`40`)
    * `3.3.4.` Tahap Penyusunan Laporan Kerja Praktek (`47`)
* **BAB IV HASIL DAN PEMBAHASAN** (`48`)
  * `4.1.` Hasil (`48`)
  * `4.2.` Pembahasan (`50`)
    * `4.2.1.` Analisis Sistem (`50`)
    * `4.2.2.` Perancangan Sistem (`56`)
    * `4.2.3.` Implementasi Sistem (`83`)
    * `4.2.4.` Pengujian Sistem (`100`)
* **BAB V KESIMPULAN DAN SARAN** (`111`)
  * `5.1.` Kesimpulan (`111`)
  * `5.2.` Saran (`112`)
* **DAFTAR PUSTAKA** (`114`)

---

## 4. DAFTAR TABEL (`vii` – `viii`)

**DAFTAR TABEL**

* **Tabel 4. 1** Logbook pelaksanaan kerja praktek (`49`)
* **Tabel 4. 2** Rancangan Output Katalog dan Detail Program Wakaf/Infaq (`71`)
* **Tabel 4. 3** Rancangan Output Kuitansi dan Sertifikat Wakaf Digital Ber-QR Code (`72`)
* **Tabel 4. 4** Rancangan Output Buku Besar Transparansi Publik (Public Ledger) (`72`)
* **Tabel 4. 5** Rancangan Output Dasbor Wakif dan Klaim Donasi Tamu (`73`)
* **Tabel 4. 6** Rancangan Output Dasbor Analitik dan Laporan Keuangan Admin (`74`)
* **Tabel 4. 7** Rancangan Output Data Penyaluran Dana (Disbursement) dan Audit Log (`75`)
* **Tabel 4. 8** Spesifikasi Lingkungan Perangkat Keras dan Perangkat Lunak Implementasi (`84`)
* **Tabel 4. 9** Hasil Pengujian Black-Box Modul Halaman Publik, Katalog Program, dan Transparansi (`101`)
* **Tabel 4. 10** Hasil Pengujian Black-Box Modul Transaksi Donasi Wakaf, Infaq, dan Sertifikat QR Code (`102`)
* **Tabel 4. 11** Hasil Pengujian Black-Box Modul Autentikasi, Dasbor Wakif, dan Klaim Donasi Tamu (`103`)
* **Tabel 4. 12** Hasil Pengujian Black-Box Modul Administrasi Program, Verifikasi Donasi, dan Penyaluran Dana (`104`)
* **Tabel 4. 13** Hasil Pengujian Black-Box Modul Pengaturan Lembaga, Hak Akses RBAC, dan Audit Log (`105`)
* **Tabel 4. 14** Rekapitulasi Hasil Pengujian Black-Box pada Seluruh Modul Sistem (`105`)
* **Tabel 4. 15** Bobot Skala Penilaian dan Kriteria Interpretasi User Acceptance Testing (UAT) (`107`)
* **Tabel 4. 16** Hasil Perhitungan Kuesioner User Acceptance Testing (UAT) (`107`)
* **Tabel 4. 17** Evaluasi Ketercapaian Rumusan Masalah terhadap Implementasi dan Pengujian Sistem (`109`)

---

## 5. DAFTAR GAMBAR (`ix` – `xi`)

**DAFTAR GAMBAR**

* **Gambar 3. 1** Metode Pelaksanaan Kerja Praktek (`35`)
* **Gambar 4. 1** Use Case Diagram (`57`)
* **Gambar 4. 2** Flowchart Sistem (`60`)
* **Gambar 4. 3** Activity Diagram (`62`)
* **Gambar 4. 4** Sequence Diagram (`64`)
* **Gambar 4. 5** Class Diagram (`66`)
* **Gambar 4. 6** Entity Relationship Diagram (`68`)
* **Gambar 4. 7** Rancangan Input Form Login (`76`)
* **Gambar 4. 8** Rancangan Input Halaman Beranda dan Kalkulator Wakaf (`77`)
* **Gambar 4. 9** Rancangan Input Formulir Ikrar Donasi Wakaf dan Infaq (`78`)
* **Gambar 4. 10** Rancangan Tampilan Status Pembayaran dan Sertifikat QR Code (`79`)
* **Gambar 4. 11** Rancangan Tampilan Buku Besar Transparansi Publik (`80`)
* **Gambar 4. 12** Rancangan Input Dasbor Wakif dan Klaim Donasi Tamu (`81`)
* **Gambar 4. 13** Rancangan Input Manajemen Program Wakaf dan Infaq (`82`)
* **Gambar 4. 14** Rancangan Input Pencatatan Donasi Offline dan Penyaluran Dana (`83`)
* **Gambar 4. 15** Implementasi Halaman Beranda Publik (`85`)
* **Gambar 4. 16** Implementasi Halaman Katalog Program Wakaf dan Infaq (`86`)
* **Gambar 4. 17** Implementasi Halaman Detail Program dan Pilihan Paket Wakaf (`87`)
* **Gambar 4. 18** Implementasi Halaman Bukti Status Setoran Wakaf (`88`)
* **Gambar 4. 19** Implementasi Sertifikat Apresiasi Wakaf Digital Ber-QR Code (`89`)
* **Gambar 4. 20** Implementasi Halaman Laporan Pengelolaan dan Penyaluran Dana (`90`)
* **Gambar 4. 21** Implementasi Halaman Cek Status Donasi dan Bukti Setoran (`91`)
* **Gambar 4. 22** Implementasi Halaman Masuk Pengguna (`92`)
* **Gambar 4. 23** Implementasi Halaman Dasbor Wakif dan Tautkan Donasi Tamu (`93`)
* **Gambar 4. 24** Implementasi Halaman Ringkasan Operasional, Analitik, dan Buku Besar Admin (`94`)
* **Gambar 4. 25** Implementasi Halaman Manajemen Program, Paket Nominal, dan Kabar (`95`)
* **Gambar 4. 26** Implementasi Halaman Manajemen Donasi, Verifikasi, dan Data Wakif (`96`)
* **Gambar 4. 27** Implementasi Halaman Penyaluran Dana, Dokumentasi BAST/LPJ, dan Buku Besar (`97`)
* **Gambar 4. 28** Implementasi Halaman Manajemen Banner Beranda dan Tanya Jawab FAQ (`98`)
* **Gambar 4. 29** Implementasi Halaman Manajemen Pengurus, Hak Akses, dan Audit Log (`99`)
* **Gambar 4. 30** Implementasi Halaman Pengaturan Identitas Lembaga, Rekening, dan Akad (`100`)
