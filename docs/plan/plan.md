# Implementation Plan: Platform Wakaf & Infaq Al Fikri Riau

## Overview

Membangun website penggalangan dana wakaf dan infaq untuk NWU (Nazhir Wakaf Umat) Al Fikri di bawah Yayasan Wakaf Islam Al Fikri Riau, dengan stack Laravel + Inertia.js + React (TypeScript) + MySQL. Cakupan MVP: katalog program, donasi tanpa login, pembayaran online dan manual, kuitansi dan sertifikat PDF, notifikasi WhatsApp/email, akun donatur, admin panel lengkap, halaman transparansi, dan konten (berita, FAQ). Spesifikasi lengkap ada di `docs/`. Daftar task detail ada di `tasks/todo.md` (task list target: file markdown default).

Dokumen terkait:

- `docs/00-overview.md` : scope, aktor, hal legal
- `docs/01-features.md` : fitur (ID `F-xxx-nn`)
- `docs/02-architecture.md` : stack, database, rute, pembayaran, keamanan
- `docs/03-design-system.md` : desain, warna, animasi, wireframe

## Architecture Decisions

- **Satu aplikasi Laravel + Inertia untuk situs publik, akun donatur, dan admin.** Alasan: satu deployment, satu autentikasi, tanpa API terpisah. Konsekuensi: admin dan publik berbagi bundle build, diatasi dengan code splitting per layout.
- **Inertia SSR untuk halaman publik.** Alasan: SEO dan pratinjau tautan WhatsApp/Facebook pada halaman program. Konsekuensi: perlu proses Node tambahan di server.
- **Guest checkout sebagai alur utama, akun opsional.** Alasan: mengurangi friksi donasi. Donasi guest ditautkan ke akun jika kontak cocok dan terverifikasi.
- **Nominal sebagai integer rupiah.** Alasan: hindari kesalahan pembulatan.
- **Status donasi lewat satu service dan state machine.** Alasan: integritas keuangan, mudah diaudit, webhook idempotent.
- **`collected_amount` hanya cache, kebenaran ada di donasi `paid` + ledger.** Ada command untuk hitung ulang.
- **Payment gateway di balik interface.** Alasan: pilihan gateway belum final, bisa diganti tanpa mengubah alur donasi. Transfer manual dibangun lebih dulu karena tidak bergantung pihak ketiga, lalu gateway menyusul.
- **Panel admin buatan sendiri (bukan Filament/Nova).** Alasan: konsistensi desain dan kontrol UX. Konsekuensi: waktu pengembangan admin lebih besar, ditebus dengan komponen `DataTable` dan form yang dipakai ulang.
- **Pemisahan kategori dana (wakaf, infaq, operasional) dan ledger.** Alasan: syarat transparansi dan akuntabilitas dana umat.
- **Notifikasi lewat queue dan channel terpisah.** WhatsApp bisa diganti penyedia tanpa menyentuh logika donasi.
- **Vertical slicing.** Urutan task mengikuti jalur fitur utuh (mis. "donatur bisa donasi manual sampai lunas") dan bukan lapisan teknis.

## Task List

Rincian tiap task (deskripsi, acceptance criteria, verifikasi, dependensi, file) ada di `tasks/todo.md`.

### Phase 0: Fondasi

- [ ] Task 1: Scaffold proyek Laravel + Inertia + React + TypeScript + MySQL
- [ ] Task 2: Kualitas kode dan CI
- [ ] Task 3: Design tokens, layout publik, dan UI kit dasar
- [ ] Task 4: Autentikasi, peran, dan seeder pengguna

### Checkpoint: Fondasi

- [ ] Build lolos, login admin berfungsi, layout publik tampil sesuai desain

### Phase 1: Program

- [ ] Task 5: Model dan migrasi program, kategori, paket
- [ ] Task 6: Admin: CRUD program (+ upload gambar)
- [ ] Task 7: Admin: paket nominal dan kabar program
- [ ] Task 8: Publik: katalog dan detail program

### Checkpoint: Program

- [ ] Admin bisa membuat program, program tampil di publik dengan progres

### Phase 2: Donasi dan Pembayaran

- [ ] Task 9: Model donasi, state machine, dan service pelunasan
- [ ] Task 10: Checkout stepper dan pembuatan donasi (transfer manual)
- [ ] Task 11: Unggah bukti transfer dan verifikasi admin
- [ ] Task 12: Halaman instruksi bayar, status donasi, dan cek donasi
- [ ] Task 13: Interface payment gateway dan integrasi gateway pertama
- [ ] Task 14: Webhook idempotent dan pencocokan nominal
- [ ] Task 15: Scheduler kedaluwarsa dan pengingat

### Checkpoint: Donasi End-to-End

- [ ] Donatur guest bisa donasi via manual dan gateway sandbox sampai status lunas, total program naik
- [ ] Review bersama yayasan sebelum lanjut

### Phase 3: Dokumen dan Notifikasi

- [ ] Task 16: Kuitansi PDF
- [ ] Task 17: Sertifikat wakaf PDF dan verifikasi QR
- [ ] Task 18: Infrastruktur notifikasi (queue, email, log)
- [ ] Task 19: Channel WhatsApp dan template pesan

### Phase 4: Admin

- [ ] Task 20: Layout admin dan dashboard
- [ ] Task 21: Manajemen donasi (daftar, detail, refund, input offline)
- [ ] Task 22: Penyaluran dana dan ledger
- [ ] Task 23: Laporan dan ekspor Excel/PDF
- [ ] Task 24: Pengaturan situs
- [ ] Task 25: Manajemen pengguna dan peran
- [ ] Task 26: Audit log

### Checkpoint: Admin

- [ ] Seluruh operasional admin keuangan bisa dijalankan tanpa bantuan developer

### Phase 5: Publik dan Donatur

- [ ] Task 27: Admin: CMS (berita, halaman, banner, FAQ, testimoni)
- [ ] Task 28: Publik: beranda
- [ ] Task 29: Publik: transparansi dan laporan periodik
- [ ] Task 30: Publik: berita, halaman statis, FAQ, kontak
- [ ] Task 31: Dashboard donatur dan tautan donasi guest

### Phase 6: Penyelesaian

- [ ] Task 32: SEO, SSR, sitemap, structured data
- [ ] Task 33: Polesan animasi dan aksesibilitas
- [ ] Task 34: Hardening keamanan dan anti-spam
- [ ] Task 35: Pengujian alur kritis (otomatis dan E2E)
- [ ] Task 36: Deployment, monitoring, backup
- [ ] Task 37: UAT bersama yayasan dan go-live

### Checkpoint: Complete

- [ ] Semua acceptance criteria terpenuhi, hal legal sudah dikonfirmasi, siap go live

### Backlog Phase 2 (setelah go-live)

- [ ] Donasi berulang (F-DON-08, F-ACC-05)
- [ ] Fundraiser / referral (F-FUN-01, F-FUN-02)
- [ ] Login Google, wakaf atas nama lebih lengkap, analitik lanjutan, integrasi unit sekolah

## Estimasi Kasar

Asumsi satu developer penuh (dibantu AI untuk boilerplate), task S/M: sekitar 10 sampai 14 minggu hingga MVP siap go live. Pembagian kasar: Phase 0-1 sekitar 2-3 minggu, Phase 2 sekitar 3 minggu, Phase 3 sekitar 1-2 minggu, Phase 4 sekitar 3 minggu, Phase 5-6 sekitar 2-3 minggu. Angka ini perkiraan, bukan komitmen; waktu terbesar yang tidak pasti ada di verifikasi akun gateway dan WhatsApp, serta revisi dari yayasan.

## Paralelisasi

- Setelah Task 3 dan 4: Task 5-8 (program) bisa jalan paralel dengan Task 18 (infrastruktur notifikasi) karena tidak berbagi file.
- Kontrak yang harus dibakukan dulu sebelum paralel: bentuk tabel `donations`/`payments` (Task 9) dan interface `PaymentGateway` (Task 13).
- Task 27-30 (konten) bisa dikerjakan paralel dengan Task 21-26 (admin keuangan).
- Harus berurutan: migrasi database, Task 9 sebelum 10-15, Task 16-17 setelah pelunasan stabil.

## Risks and Mitigations

| Risk                                                                | Impact | Mitigation                                                                                                                  |
| ------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------- |
| Status legal nazhir/wakaf uang belum jelas (BWI, rekening, LKS-PWU) | High   | Konfirmasi dengan pengurus sebelum go live; sistem mendukung pemisahan dana dan bisa dirilis dulu sebagai infaq/donasi umum |
| Verifikasi akun payment gateway lama atau ditolak                   | High   | Ajukan sejak awal proyek; transfer manual + QRIS statis sebagai cadangan; gateway di balik interface                        |
| Webhook ganda atau terlewat menyebabkan data uang salah             | High   | Idempotensi, lock baris, signature, log payload, command rekonsiliasi dan hitung ulang                                      |
| Nomor WhatsApp diblokir bila memakai penyedia tidak resmi           | Med    | Pakai Cloud API resmi bila memungkinkan; email sebagai cadangan; kirim lewat queue dengan batas laju                        |
| Spam/penyalahgunaan checkout (donasi palsu, scraping nomor)         | Med    | Rate limit, Turnstile, cek status wajib invoice + WA                                                                        |
| Scope admin membengkak                                              | Med    | Tetapkan P0/P1/P2; fitur P2 masuk backlog; pakai komponen reuse                                                             |
| SSR menambah kompleksitas deploy                                    | Low    | Aktifkan SSR di akhir (Task 32), aplikasi tetap jalan tanpa SSR sebelumnya                                                  |
| Warna logo tidak akurat dari perkiraan                              | Low    | Ambil nilai dari file logo asli di Task 3                                                                                   |
| Data pribadi donatur bocor                                          | High   | Akses minimal per peran, tidak menampilkan kontak di publik, backup terenkripsi, audit log                                  |

## Open Questions (perlu keputusan manusia)

1. Apakah NWU Al Fikri sudah terdaftar sebagai nazhir di BWI, dan rekening mana yang dipakai untuk wakaf uang? (menentukan teks legal dan jenis sertifikat)
2. Payment gateway pilihan: Midtrans, Xendit, Duitku, Tripay, atau lainnya? Siapa yang mengurus pendaftaran akunnya?
3. Penyedia WhatsApp: Cloud API resmi atau penyedia pihak ketiga? Nomor mana yang dipakai?
4. Apakah ada ujrah/biaya operasional nazhir, dan berapa persennya per jenis dana?
5. Domain dan hosting: subdomain `wakaf.alfikririau.sch.id` atau domain terpisah? Siapa pemegang akses DNS?
6. Daftar program awal yang akan dirilis (judul, target, aset foto dan dokumen) dan siapa yang menyiapkan konten.
7. Tanda tangan dan stempel digital siapa yang dipakai di sertifikat, dan teks ikrar yang disetujui?
8. Apakah donasi anonim boleh menampilkan nominal di daftar donatur publik?
9. Perlu integrasi dengan sistem SPMB / website utama (mis. tautan, SSO) di MVP atau nanti?
10. Siapa saja pengguna admin awal dan peran masing-masing?
