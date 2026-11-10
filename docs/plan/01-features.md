# 01. Spesifikasi Fitur

Legenda prioritas: **P0** = wajib MVP, **P1** = MVP jika waktu cukup, **P2** = Phase 2.
Setiap fitur punya ID (contoh `F-PRG-02`) supaya bisa dirujuk di `tasks/todo.md`.

---

## A. Halaman Publik

### F-PUB-01 Beranda (P0)

- Hero: judul, subjudul, tombol "Mulai Berwakaf", statistik (total terkumpul, jumlah wakif, program aktif).
- Program unggulan (carousel / grid 3 kartu), di-set admin lewat flag `is_featured`.
- Kategori program (ikon): Wakaf Pembangunan, Wakaf Uang, Wakaf Quran, Infaq Pendidikan, Infaq Umum.
- Cara berwakaf dalam 3 langkah.
- Donasi terbaru (ticker nama donatur + nominal + doa singkat, bisa disamarkan "Hamba Allah").
- Laporan dan transparansi (ringkasan + tautan).
- Berita terbaru, testimoni wakif, FAQ singkat, CTA akhir.
- Tautan balik ke website utama yayasan dan unit sekolah.

### F-PUB-02 Header dan Footer (P0)

- Navbar: Program, Cara Berwakaf, Transparansi, Berita, Tentang, tombol Donasi dan Masuk.
- Navbar sticky dengan efek blur saat scroll.
- Footer: alamat sekretariat, kontak, rekening resmi, media sosial, tautan legal.

### F-PUB-03 Tentang NWU Al Fikri (P1)

Profil nazhir, struktur pengurus, legalitas (nomor BWI jika ada), visi misi, tautan ke yayasan.

### F-PUB-04 Panduan Wakaf dan FAQ (P1)

Pengertian wakaf, wakaf vs infaq, rukun wakaf, alur donasi, FAQ (accordion), bisa dicari.

### F-PUB-05 Kontak (P1)

Info kontak, peta, tombol WhatsApp, form pesan (masuk ke admin).

---

## B. Program

### F-PRG-01 Katalog Program (P0)

- Grid kartu: gambar, judul, kategori, progress bar, terkumpul / target, sisa hari, jumlah donatur.
- Filter: kategori, jenis (wakaf / infaq), status (aktif / selesai). Urutan: terbaru, hampir selesai, terpopuler.
- Pencarian judul, paginasi atau infinite scroll.
- State kosong dan skeleton loading.

### F-PRG-02 Detail Program (P0)

- Galeri gambar (slider) dan video embed opsional.
- Judul, kategori, lokasi, progress, target, terkumpul, sisa hari, tombol **Donasi Sekarang** (sticky di mobile, panel di sisi kanan di desktop).
- Tab: **Deskripsi**, **Kabar Terbaru**, **Donatur**, **Doa**, **Penyaluran**.
- Deskripsi rich text (heading, gambar, daftar).
- Info nazhir dan ujrah (jika ada), dokumen pendukung (RAB, legalitas lahan) yang bisa diunduh.
- Tombol bagikan: WhatsApp, Facebook, X, salin tautan. Meta Open Graph per program.
- Program terkait.

### F-PRG-03 Jenis Program (P0)

| Jenis             | Perilaku                                                             |
| ----------------- | -------------------------------------------------------------------- |
| Wakaf Uang        | Nominal bebas atau paket, ada ikrar wakaf, sertifikat                |
| Wakaf Pembangunan | Target nominal, bisa paket satuan (misal "1 m2 lantai masjid")       |
| Wakaf Paket       | Kuantitas x harga satuan (misal Mushaf Al-Quran, Rp x per eksemplar) |
| Infaq / Sedekah   | Nominal bebas, tanpa target (open-ended)                             |

### F-PRG-04 Paket Nominal (P0)

Setiap program punya daftar paket (label, nominal, deskripsi, ikon). Contoh: "Wakaf 1 Al-Quran", "Wakaf 1 m2". Donatur memilih paket atau nominal bebas (jika diizinkan).

### F-PRG-05 Kabar Terbaru Program (P0)

Admin menulis update (teks, foto, tanggal). Donatur yang berdonasi ke program tersebut dapat notifikasi WhatsApp/email (opsional, P1).

### F-PRG-06 Status Program (P0)

`draft`, `aktif`, `selesai` (target tercapai), `berakhir` (waktu habis), `diarsipkan`. Program selesai tetap tampil dengan label dan laporan akhir.

---

## C. Alur Donasi (Checkout)

### F-DON-01 Stepper Donasi (P0)

Desain satu halaman dengan 3 langkah dan animasi transisi:

1. **Nominal**: pilih paket atau ketik nominal. Validasi minimum (default Rp10.000, bisa diatur per program). Format rupiah otomatis.
2. **Data Wakif**: nama, WhatsApp, email (opsional), opsi "Sembunyikan nama (Hamba Allah)", doa/pesan (opsional), checkbox ikrar wakaf (khusus jenis wakaf).
3. **Pembayaran**: pilih metode, ringkasan, tombol bayar.

### F-DON-02 Guest Checkout (P0)

Tidak wajib login. Jika WhatsApp atau email sudah dipakai akun, tawarkan login untuk menyimpan riwayat (tidak memaksa).

### F-DON-03 Ikrar Wakaf Digital (P0)

Teks ikrar ditampilkan, wakif menyetujui dengan centang. Nama, tanggal, program, nominal disimpan sebagai bagian data donasi.

### F-DON-04 Wakaf atas Nama Orang Lain (P1)

Opsi "Atas nama" (untuk orang tua, almarhum, keluarga). Nama muncul di sertifikat.

### F-DON-05 Biaya Layanan (P1)

Opsi donatur menanggung biaya gateway agar dana yang diterima program utuh. Tampil jelas sebagai baris terpisah.

### F-DON-06 Cek Status Donasi (P0)

Halaman publik: masukkan nomor invoice + nomor WhatsApp (atau kode dari email) untuk melihat status dan mengunduh bukti.

### F-DON-07 Invoice dan Kode Unik (P0)

Nomor invoice format `AF-YYMM-000123`. Untuk transfer manual ditambah kode unik 3 digit agar mudah dicocokkan. Kode unik dihitung sebagai bagian dari donasi dan ditampilkan jelas.

### F-DON-08 Donasi Berulang (P2)

Infaq rutin bulanan: pilih tanggal dan nominal, pengingat WhatsApp/email, tautan bayar otomatis tiap periode. Donatur bisa jeda atau berhenti dari dashboard.

### F-DON-09 Anti-Spam (P0)

Rate limit per IP dan per nomor, honeypot, captcha ringan (Cloudflare Turnstile) pada guest checkout.

---

## D. Pembayaran

### F-PAY-01 Payment Gateway (P0)

Integrasi satu gateway di balik interface `PaymentGateway` (bisa diganti). Metode: Virtual Account bank, QRIS dinamis, e-wallet (GoPay, ShopeePay, DANA, dsb. sesuai gateway). Halaman instruksi bayar dengan hitung mundur masa berlaku.

### F-PAY-02 Webhook (P0)

Endpoint callback dengan verifikasi signature, **idempotent** (callback ganda tidak membuat donasi ganda), semua payload disimpan untuk audit.

### F-PAY-03 Transfer Manual (P0)

Rekening resmi yayasan + kode unik. Donatur upload bukti transfer. Masuk antrian verifikasi admin keuangan.

### F-PAY-04 QRIS Statis Yayasan (P1)

Opsi QRIS statis milik yayasan sebagai cadangan, diverifikasi manual.

### F-PAY-05 Kedaluwarsa (P0)

Donasi `pending` yang melewati batas waktu otomatis menjadi `expired` lewat scheduler. Donatur bisa membuat ulang pembayaran dengan satu klik.

### F-PAY-06 Refund / Pembatalan (P1)

Admin bisa menandai donasi `refunded` dengan alasan; tercatat di audit log dan mengurangi total program.

---

## E. Akun Donatur

### F-ACC-01 Registrasi dan Login (P0)

Email atau nomor WhatsApp + password. Login Google (P1). Verifikasi email, lupa password.

### F-ACC-02 Dashboard Donatur (P0)

Ringkasan total donasi, jumlah program didukung, riwayat donasi (filter, status), unduh kuitansi dan sertifikat.

### F-ACC-03 Profil (P0)

Ubah nama, kontak, password, preferensi notifikasi, hapus akun (anonimisasi data).

### F-ACC-04 Tautkan Donasi Guest (P1)

Donasi yang dibuat sebagai guest otomatis ditautkan ke akun jika nomor WhatsApp/email cocok dan terverifikasi.

### F-ACC-05 Donasi Berulang (P2)

Kelola langganan infaq rutin.

---

## F. Notifikasi

### F-NTF-01 Notifikasi Transaksional (P0)

| Event                                       | Kanal           |
| ------------------------------------------- | --------------- |
| Donasi dibuat (instruksi bayar)             | WhatsApp, email |
| Pembayaran berhasil (kuitansi + sertifikat) | WhatsApp, email |
| Hampir kedaluwarsa (pengingat)              | WhatsApp        |
| Donasi kedaluwarsa                          | Email           |
| Bukti transfer diterima / ditolak           | WhatsApp, email |

### F-NTF-02 Notifikasi Admin (P1)

Donasi manual baru, program mencapai target, webhook gagal. Kanal: email dan/atau grup WhatsApp admin.

### F-NTF-03 Kabar Program ke Donatur (P1)

Update program dikirim ke donatur program tersebut (dengan opsi berhenti berlangganan).

Semua pengiriman lewat **queue** dengan retry dan log status.

---

## G. Kuitansi dan Sertifikat

### F-DOC-01 Kuitansi PDF (P0)

Nomor, tanggal, nama, program, nominal, metode, stempel digital yayasan, QR verifikasi.

### F-DOC-02 Sertifikat Wakaf (P0)

Dibuat otomatis saat pembayaran lunas untuk program berjenis wakaf. Desain elegan dengan logo yayasan, nama wakif (atau "atas nama"), program, nominal, tanggal, tanda tangan ketua nazhir, QR verifikasi. Catatan legal ada di dokumen 00 bagian 6.

### F-DOC-03 Verifikasi Dokumen (P1)

Halaman publik `/verifikasi/{kode}` untuk memeriksa keaslian kuitansi atau sertifikat dari QR.

---

## H. Transparansi dan Laporan Publik

### F-TRN-01 Halaman Transparansi (P0)

- Total dana terkumpul, tersalurkan, saldo per kategori dana.
- Grafik pertumbuhan bulanan.
- Daftar penyaluran (tanggal, program, nominal, penerima/manfaat, dokumentasi foto).

### F-TRN-02 Laporan Periodik (P1)

Admin mengunggah laporan bulanan/tahunan (PDF) dan opsional laporan audit. Ditampilkan sebagai daftar unduhan.

### F-TRN-03 Daftar Donatur Publik (P0)

Per program: nama (atau Hamba Allah), nominal (opsional disembunyikan), waktu, doa.

---

## I. Konten

### F-CNT-01 Berita (P0)

CRUD artikel (judul, slug, thumbnail, isi rich text, kategori, tag, status draft/terbit, jadwal terbit), halaman daftar dan detail, SEO meta.

### F-CNT-02 Banner Beranda (P1)

Slide hero yang bisa diatur admin (gambar, judul, tautan, urutan, periode tayang).

### F-CNT-03 Halaman Statis (P0)

Tentang, Kebijakan Privasi, Syarat dan Ketentuan, Panduan. Editor rich text.

### F-CNT-04 FAQ dan Testimoni (P1)

CRUD FAQ (kategori, urutan) dan testimoni wakif (nama, foto, kutipan, tampil/sembunyi).

---

## J. Fundraiser dan Referral (P2)

### F-FUN-01 Link Fundraiser

Donatur membuat halaman penggalangan pribadi untuk program tertentu (kode unik, target pribadi). Donasi lewat link ini tercatat atas nama fundraiser.

### F-FUN-02 Leaderboard dan Statistik

Papan peringkat fundraiser, statistik klik dan konversi.

---

## K. Admin Panel

Dibangun dalam aplikasi yang sama (Inertia + React) di prefix `/admin`, dengan layout tersendiri.

### F-ADM-01 Dashboard (P0)

Kartu ringkasan (donasi hari ini, bulan ini, total, donatur baru, donasi pending), grafik donasi 30 hari, program teratas, antrian verifikasi manual, aktivitas terbaru.

### F-ADM-02 Manajemen Program (P0)

CRUD program: judul, slug, kategori, jenis, target, tanggal mulai dan selesai, deskripsi rich text, galeri, paket nominal, lokasi, dokumen, status, flag unggulan, kategori dana (wakaf / infaq / operasional), persen ujrah. Duplikasi program, urutkan, pratinjau sebelum terbit.

### F-ADM-03 Kabar Program (P0)

CRUD update per program dengan unggah foto.

### F-ADM-04 Manajemen Donasi (P0)

Tabel dengan filter (status, program, metode, tanggal, pencarian nama/invoice/WA), detail donasi, riwayat status, kirim ulang notifikasi, unduh kuitansi/sertifikat, tandai refund.

### F-ADM-05 Verifikasi Transfer Manual (P0)

Antrian bukti transfer: lihat gambar, nominal harus cocok, tombol Setujui / Tolak (alasan wajib). Setujui memicu pembayaran lunas, kuitansi, dan notifikasi.

### F-ADM-06 Input Donasi Offline (P1)

Admin mencatat donasi tunai/langsung (kotak amal, penerimaan di sekretariat) agar total terpusat.

### F-ADM-07 Penyaluran Dana (P0)

CRUD penyaluran: program, tanggal, nominal, penerima manfaat/vendor, keterangan, bukti (foto, nota, PDF). Validasi: total penyaluran tidak boleh melebihi dana tersedia pada kategori dana terkait (kecuali diizinkan Super Admin). Bisa ditandai "tampilkan di publik".

### F-ADM-08 Laporan dan Ekspor (P0)

Laporan donasi (periode, program, metode), laporan penyaluran, rekap per kategori dana, rekap donatur. Ekspor Excel dan PDF.

### F-ADM-09 Data Donatur (P1)

Daftar donatur, total sumbangan, riwayat, catatan admin, kirim pesan broadcast (WhatsApp/email) dengan segmentasi sederhana.

### F-ADM-10 Konten (P0)

Berita, banner, halaman, FAQ, testimoni, laporan periodik.

### F-ADM-11 Pengguna dan Peran (P0)

CRUD pengguna admin, penetapan peran (Super Admin, Admin Keuangan, Admin Konten, Auditor) dengan permission granular.

### F-ADM-12 Pengaturan (P0)

Identitas situs, kontak, rekening resmi, minimal donasi, masa berlaku pembayaran, biaya layanan, teks ikrar, kredensial gateway (disimpan di `.env`, bukan database), template pesan WhatsApp/email, tanda tangan dan stempel untuk dokumen.

### F-ADM-13 Audit Log (P0)

Mencatat siapa mengubah apa dan kapan untuk entitas sensitif (donasi, penyaluran, program, pengaturan, pengguna). Tidak bisa dihapus lewat UI.

---

## L. SEO, Analitik, dan Performa

### F-SEO-01 SEO (P0)

Meta title/description per halaman, Open Graph dan Twitter card, sitemap.xml, robots.txt, structured data (Organization, Article), URL slug bersih. Render sisi server (Inertia SSR) untuk halaman publik agar terindeks dan pratinjau tautan WhatsApp benar.

### F-SEO-02 Analitik (P1)

Google Analytics / Plausible, event: lihat program, mulai donasi, donasi berhasil. Pixel Meta opsional.

### F-SEO-03 Performa (P0)

Target Lighthouse Performance >= 85 di halaman publik. Gambar WebP responsif, lazy load, cache.

---

## M. Persyaratan Non-Fungsional

| Area                | Persyaratan                                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keamanan            | HTTPS, CSRF, validasi server, hashing password (bcrypt/argon2), rate limiting, verifikasi signature webhook, kredensial di env, backup harian terenkripsi |
| Integritas keuangan | Nominal disimpan sebagai integer rupiah, transaksi DB atomik, webhook idempotent, status berubah hanya lewat state machine                                |
| Privasi             | Nomor WA dan email tidak tampil publik, opsi anonim, kebijakan privasi, anonimisasi saat hapus akun                                                       |
| Ketersediaan        | Queue worker dan scheduler dijalankan Supervisor, health check, monitoring error (Sentry atau setara)                                                     |
| Aksesibilitas       | Kontras WCAG AA, navigasi keyboard, label form, `prefers-reduced-motion` dihormati                                                                        |
| Responsif           | Desktop-first yang tetap nyaman di tablet dan mobile (breakpoint 360, 768, 1024, 1280)                                                                    |
| Bahasa              | Bahasa Indonesia; struktur siap i18n (Inggris/Arab di masa depan)                                                                                         |
| Pengujian           | Test otomatis untuk alur pembayaran, webhook, perhitungan total, dan otorisasi peran                                                                      |
