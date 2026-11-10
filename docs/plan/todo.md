# Task List: Platform Wakaf & Infaq Al Fikri Riau

Format mengikuti skill planning-and-task-breakdown. Perintah verifikasi memakai asumsi umum Laravel (`php artisan test`, `npm run build`); sesuaikan dengan repo setelah Task 1.
Ukuran: XS 1 file, S 1-2, M 3-5. Task yang melebihi M dipecah. Detail fitur: `docs/01-features.md`.

---

# Phase 0: Fondasi

## Task 1: Scaffold proyek

**Description:** Buat proyek Laravel dengan starter kit Inertia + React + TypeScript, hubungkan MySQL, atur `.env.example`, struktur folder sesuai `docs/02-architecture.md`.

**Acceptance criteria:**

- [ ] Aplikasi berjalan lokal, halaman awal Inertia tampil
- [ ] Koneksi MySQL berhasil dan migrasi bawaan jalan
- [ ] `.env.example` lengkap (DB, mail, queue, gateway placeholder)
- [ ] README berisi langkah setup lokal

**Verification:**

- [ ] Tests pass: `php artisan test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: buka `/` di browser tanpa error console

**Dependencies:** None

**Files likely touched:**

- `composer.json`, `package.json`
- `.env.example`
- `README.md`

**Estimated scope:** Small

## Task 2: Kualitas kode dan CI

**Description:** Pasang Laravel Pint, ESLint, Prettier, TypeScript strict, Pest, dan workflow CI.

**Acceptance criteria:**

- [ ] `pint --test`, `eslint`, `tsc --noEmit`, `pest` berjalan di CI
- [ ] CI gagal bila salah satu gagal

**Verification:**

- [ ] Tests pass: `php artisan test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: push branch uji, CI hijau

**Dependencies:** Task 1

**Files likely touched:**

- `.github/workflows/ci.yml`
- `pint.json`, `eslint.config.js`, `tsconfig.json`

**Estimated scope:** Small

## Task 3: Design tokens, layout publik, UI kit dasar

**Description:** Ambil warna pasti dari file logo, definisikan token (`docs/03-design-system.md`), pasang font self-host, buat `PublicLayout` (navbar sticky blur, footer), dan komponen dasar (Button, Input, Card, Badge, Skeleton, Toast). Sertakan helper Motion dan pengecekan `prefers-reduced-motion`.

**Acceptance criteria:**

- [ ] Token warna dan font terpasang, kontras tombol primary >= 4.5:1
- [ ] Navbar berubah gaya saat scroll, footer sesuai desain
- [ ] Halaman "style guide" internal menampilkan semua komponen dasar
- [ ] Animasi mati/dikurangi saat reduced motion aktif

**Verification:**

- [ ] Tests pass: `php artisan test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: cek di lebar 360, 768, 1280; cek keyboard focus

**Dependencies:** Task 1

**Files likely touched:**

- `resources/css/app.css`
- `resources/js/layouts/PublicLayout.tsx`
- `resources/js/components/ui/*`
- `resources/js/lib/motion.ts`
- `resources/js/pages/dev/StyleGuide.tsx`

**Estimated scope:** Medium

## Task 4: Autentikasi, peran, seeder

**Description:** Login/registrasi/lupa password (email atau WhatsApp + password), pasang spatie permission, buat peran Super Admin, Admin Keuangan, Admin Konten, Auditor, Donatur beserta permission dasar dan seeder akun awal.

**Acceptance criteria:**

- [ ] Login dan logout berfungsi untuk donatur dan admin
- [ ] Peran dan permission ter-seed; rute `/admin` hanya bisa diakses admin
- [ ] Donatur yang membuka `/admin` mendapat 403
- [ ] Rate limit pada login

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Auth`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: login dengan tiap peran, uji akses halaman

**Dependencies:** Task 1

**Files likely touched:**

- `app/Models/User.php`
- `database/seeders/RoleSeeder.php`
- `app/Http/Middleware/*`
- `resources/js/pages/auth/*`
- `tests/Feature/AuthTest.php`

**Estimated scope:** Medium

## Checkpoint: Fondasi

- [ ] Semua test pass dan build bersih
- [ ] Login semua peran berfungsi
- [ ] Layout publik sesuai desain
- [ ] Review dengan manusia sebelum lanjut

---

# Phase 1: Program

## Task 5: Model dan migrasi program

**Description:** Migrasi, model, enum, factory, dan seeder untuk `program_categories`, `programs`, `program_packages`, `program_updates`, `program_documents` (`docs/02-architecture.md` bagian 3).

**Acceptance criteria:**

- [ ] Migrasi bisa naik dan turun tanpa error
- [ ] Enum tipe, status, dan kategori dana terdefinisi
- [ ] Seeder membuat 6 program contoh dengan paket
- [ ] Relasi model teruji

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Program`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: `php artisan migrate:fresh --seed`

**Dependencies:** Task 1

**Files likely touched:**

- `database/migrations/*_create_programs_tables.php`
- `app/Models/Program.php`, `ProgramPackage.php`
- `app/Enums/ProgramType.php`, `ProgramStatus.php`
- `database/seeders/ProgramSeeder.php`

**Estimated scope:** Medium

## Task 6: Admin CRUD program

**Description:** Halaman admin untuk daftar, buat, ubah, hapus (soft), duplikasi program, upload galeri (medialibrary, WebP), editor rich text (Tiptap), dan pratinjau. Fitur: F-ADM-02.

**Acceptance criteria:**

- [ ] Validasi: judul, target, tanggal, kategori dana wajib sesuai tipe
- [ ] Slug otomatis dan unik
- [ ] Gambar dikonversi ke WebP berbagai ukuran
- [ ] Hanya peran dengan permission `programs.manage` yang bisa mengubah

**Verification:**

- [ ] Tests pass: `php artisan test --filter=AdminProgram`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: buat program lengkap dari admin, lihat pratinjau

**Dependencies:** Task 4, Task 5

**Files likely touched:**

- `app/Http/Controllers/Admin/ProgramController.php`
- `app/Http/Requests/ProgramRequest.php`
- `resources/js/pages/admin/programs/{Index,Form}.tsx`
- `resources/js/components/admin/RichTextEditor.tsx`

**Estimated scope:** Medium

## Task 7: Admin paket nominal dan kabar program

**Description:** Kelola paket nominal per program dan kabar terbaru (teks, foto, tanggal). Fitur: F-PRG-04, F-PRG-05, F-ADM-03.

**Acceptance criteria:**

- [ ] Tambah, ubah, urutkan, nonaktifkan paket
- [ ] Kabar program bisa dibuat dan dijadwalkan terbit
- [ ] Validasi nominal paket >= minimum program

**Verification:**

- [ ] Tests pass: `php artisan test --filter=ProgramPackage`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: paket dan kabar tampil di form program

**Dependencies:** Task 6

**Files likely touched:**

- `app/Http/Controllers/Admin/ProgramPackageController.php`
- `app/Http/Controllers/Admin/ProgramUpdateController.php`
- `resources/js/pages/admin/programs/{Packages,Updates}.tsx`

**Estimated scope:** Medium

## Task 8: Publik katalog dan detail program

**Description:** Halaman `/program` (filter, cari, urut, paginasi, skeleton) dan `/program/{slug}` (galeri, panel donasi sticky, tab deskripsi/kabar/donatur/doa/penyaluran, bagikan, program terkait). Fitur: F-PRG-01, F-PRG-02, F-PRG-06.

**Acceptance criteria:**

- [ ] Filter kategori/jenis/status dan pencarian berfungsi tanpa reload penuh
- [ ] Progress bar beranimasi saat terlihat
- [ ] Program selesai/berakhir tampil dengan label dan tombol donasi nonaktif
- [ ] Di mobile, bar donasi sticky di bawah

**Verification:**

- [ ] Tests pass: `php artisan test --filter=PublicProgram`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: bandingkan dengan wireframe di desktop dan mobile

**Dependencies:** Task 3, Task 5

**Files likely touched:**

- `app/Http/Controllers/Public/ProgramController.php`
- `resources/js/pages/public/programs/{Index,Show}.tsx`
- `resources/js/components/program/{ProgramCard,ProgressBar,ProgramTabs}.tsx`

**Estimated scope:** Medium

## Checkpoint: Program

- [ ] Test pass, build bersih
- [ ] Admin membuat program dan muncul di katalog publik
- [ ] Review dengan manusia sebelum lanjut

---

# Phase 2: Donasi dan Pembayaran

## Task 9: Model donasi, state machine, service pelunasan

**Description:** Migrasi `donations`, `payments`, `donation_status_histories`, `fund_ledgers`; service `CreateDonation` (generate invoice, kode unik) dan `MarkDonationAsPaid` (transaction, lock, history, update cache program, ledger, dispatch event setelah commit). Fitur: F-DON-07, aturan di dokumen 02 bagian 4.

**Acceptance criteria:**

- [ ] Transisi status tidak valid ditolak
- [ ] Memanggil pelunasan dua kali tidak menggandakan total program atau ledger
- [ ] Program berubah `completed` saat target tercapai
- [ ] Nomor invoice unik dan berurutan (`AF-YYMM-000123`)
- [ ] Command `programs:recalculate` menghasilkan angka sama dengan cache

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Donation`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: simulasi pelunasan dari tinker, cek total dan ledger

**Dependencies:** Task 5

**Files likely touched:**

- `database/migrations/*_create_donations_tables.php`
- `app/Models/{Donation,Payment}.php`
- `app/Services/Donation/{CreateDonation,MarkDonationAsPaid}.php`
- `tests/Feature/DonationStateTest.php`

**Estimated scope:** Medium

## Task 10: Checkout stepper dan pembuatan donasi (manual)

**Description:** Halaman `/program/{slug}/donasi` dengan 3 langkah (nominal, data wakif, pembayaran), ikrar wakaf, opsi anonim dan doa, validasi server, buat donasi dengan metode transfer manual. Fitur: F-DON-01, 02, 03, 09 (rate limit dasar).

**Acceptance criteria:**

- [ ] Format rupiah otomatis, minimum dari program, paket bisa dipilih
- [ ] Ikrar wajib untuk program wakaf
- [ ] Setelah submit, donatur diarahkan ke halaman instruksi dengan invoice
- [ ] Rate limit aktif pada endpoint pembuatan donasi
- [ ] Transisi antar langkah halus, tinggi kontainer beranimasi

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Checkout`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: donasi dari awal sampai halaman instruksi (desktop dan mobile)

**Dependencies:** Task 8, Task 9

**Files likely touched:**

- `app/Http/Controllers/Public/DonationController.php`
- `app/Http/Requests/StoreDonationRequest.php`
- `resources/js/pages/public/donation/Checkout.tsx`
- `resources/js/components/donation/{AmountPicker,DonationStepper}.tsx`

**Estimated scope:** Medium

## Task 11: Bukti transfer dan verifikasi admin

**Description:** Donatur unggah bukti transfer; admin keuangan melihat antrian, menyetujui atau menolak (alasan wajib). Setujui memanggil `MarkDonationAsPaid`. Fitur: F-PAY-03, F-ADM-05.

**Acceptance criteria:**

- [ ] File divalidasi (tipe, ukuran) dan disimpan di disk privat
- [ ] Bukti hanya bisa dilihat admin berizin lewat signed URL
- [ ] Tolak mengirim alasan ke donatur dan status bukti `rejected`
- [ ] Setujui mengubah donasi ke `paid` sekali saja

**Verification:**

- [ ] Tests pass: `php artisan test --filter=ManualTransfer`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: alur unggah, setujui, tolak

**Dependencies:** Task 9, Task 10

**Files likely touched:**

- `app/Http/Controllers/Public/ProofController.php`
- `app/Http/Controllers/Admin/VerificationController.php`
- `resources/js/pages/admin/verification/Index.tsx`

**Estimated scope:** Medium

## Task 12: Halaman instruksi bayar, status, cek donasi

**Description:** Halaman `/donasi/{invoice}` (instruksi, hitung mundur, tombol salin, status auto-refresh) dan `/cek-donasi` (invoice + nomor WA). Fitur: F-DON-06.

**Acceptance criteria:**

- [ ] Status berubah di layar tanpa reload saat donasi lunas
- [ ] Cek donasi menolak kombinasi yang salah tanpa membocorkan keberadaan invoice
- [ ] Animasi centang dan konfeti singkat saat lunas

**Verification:**

- [ ] Tests pass: `php artisan test --filter=DonationStatus`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: pelunasan dari admin terlihat langsung di halaman donatur

**Dependencies:** Task 10

**Files likely touched:**

- `app/Http/Controllers/Public/DonationStatusController.php`
- `resources/js/pages/public/donation/{Instruction,Check}.tsx`
- `resources/js/components/donation/PaymentInstruction.tsx`

**Estimated scope:** Medium

## Task 13: Interface gateway dan integrasi pertama

**Description:** Definisikan `PaymentGateway`, implementasi gateway terpilih (default Midtrans sandbox) untuk VA, QRIS, e-wallet, tambahkan pemilihan metode di checkout. Fitur: F-PAY-01.

**Acceptance criteria:**

- [ ] Membuat charge sandbox untuk minimal VA dan QRIS
- [ ] Kode VA/QR tampil di halaman instruksi dengan masa berlaku
- [ ] Gateway dapat diganti lewat config tanpa mengubah controller
- [ ] Kredensial hanya dari `.env`

**Verification:**

- [ ] Tests pass: `php artisan test --filter=PaymentGateway` (HTTP di-fake)
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: bayar di simulator sandbox

**Dependencies:** Task 10, keputusan Open Question 2

**Files likely touched:**

- `app/Services/Payment/{PaymentGateway,MidtransGateway}.php`
- `config/payment.php`
- `resources/js/components/donation/PaymentMethodList.tsx`

**Estimated scope:** Medium

## Task 14: Webhook idempotent

**Description:** Endpoint `POST /webhooks/payment/{gateway}` dengan verifikasi signature, log payload, idempotensi, pencocokan nominal, dan pemanggilan `MarkDonationAsPaid`. Fitur: F-PAY-02.

**Acceptance criteria:**

- [ ] Signature salah ditolak dan tercatat
- [ ] Callback ganda tidak mengubah apa pun
- [ ] Nominal tidak cocok menandai donasi untuk review manual
- [ ] Callback untuk referensi tak dikenal dibalas 200 dan dicatat

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Webhook`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: kirim ulang notifikasi dari dashboard sandbox

**Dependencies:** Task 13

**Files likely touched:**

- `app/Http/Controllers/Webhook/PaymentWebhookController.php`
- `app/Models/PaymentWebhookLog.php`
- `routes/web.php` (kecualikan CSRF)
- `tests/Feature/WebhookTest.php`

**Estimated scope:** Medium

## Task 15: Scheduler kedaluwarsa dan pengingat

**Description:** Command `donations:expire-pending` tiap 5 menit, job pengingat sebelum kedaluwarsa, tombol "buat ulang pembayaran". Fitur: F-PAY-05.

**Acceptance criteria:**

- [ ] Donasi pending melewati batas menjadi `expired` dan tercatat di history
- [ ] Donasi lunas tidak pernah ikut kedaluwarsa
- [ ] Pembuatan ulang membuat donasi baru dengan data yang sama

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Expire`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: `php artisan schedule:test`

**Dependencies:** Task 9

**Files likely touched:**

- `app/Console/Commands/ExpirePendingDonations.php`
- `routes/console.php`
- `tests/Feature/ExpireDonationsTest.php`

**Estimated scope:** Small

## Checkpoint: Donasi End-to-End

- [ ] Test pass, build bersih
- [ ] Donatur guest bisa donasi manual dan gateway sandbox sampai lunas
- [ ] Total program dan ledger benar
- [ ] Review bersama yayasan (alur, teks ikrar, metode bayar)

---

# Phase 3: Dokumen dan Notifikasi

## Task 16: Kuitansi PDF

**Description:** Generator kuitansi PDF (queue), tabel `documents`, kode verifikasi, unduhan dari halaman status. Fitur: F-DOC-01.

**Acceptance criteria:**

- [ ] Kuitansi dibuat otomatis setelah donasi lunas
- [ ] Isi sesuai desain (logo, rincian, QR)
- [ ] Hanya pemilik donasi atau admin yang bisa mengunduh

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Receipt`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: buka PDF hasil, cek teks dan QR

**Dependencies:** Task 9, Task 18

**Files likely touched:**

- `app/Services/Document/ReceiptGenerator.php`
- `app/Jobs/GenerateReceipt.php`
- `resources/views/pdf/receipt.blade.php`

**Estimated scope:** Medium

## Task 17: Sertifikat wakaf dan verifikasi QR

**Description:** Sertifikat A4 landscape untuk program wakaf (nama wakif atau "atas nama", teks Arab Amiri, tanda tangan/stempel dari pengaturan) dan halaman `/verifikasi/{code}`. Fitur: F-DOC-02, F-DOC-03, F-DON-04.

**Acceptance criteria:**

- [ ] Sertifikat hanya untuk program berjenis wakaf
- [ ] Teks Arab tampil benar (arah RTL, huruf tersambung)
- [ ] Halaman verifikasi menampilkan nama, program, nominal, tanggal tanpa data kontak
- [ ] Judul dokumen mengikuti keputusan legal Open Question 1

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Certificate`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: cetak sertifikat, scan QR dengan ponsel

**Dependencies:** Task 16

**Files likely touched:**

- `app/Services/Document/CertificateGenerator.php`
- `resources/views/pdf/certificate.blade.php`
- `app/Http/Controllers/Public/VerifyController.php`
- `resources/js/pages/public/Verify.tsx`

**Estimated scope:** Medium

## Task 18: Infrastruktur notifikasi

**Description:** Queue worker, kelas Notification per event, channel email, `notification_logs`, template yang bisa diubah dari pengaturan. Fitur: F-NTF-01 (email).

**Acceptance criteria:**

- [ ] Email instruksi bayar, lunas (lampirkan kuitansi), kedaluwarsa terkirim lewat queue
- [ ] Kegagalan dicatat dan di-retry dengan backoff
- [ ] Pengiriman terjadi setelah commit transaksi

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Notification`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: lihat email di Mailpit/Mailtrap

**Dependencies:** Task 9

**Files likely touched:**

- `app/Notifications/*`
- `app/Models/NotificationLog.php`
- `resources/views/emails/*`

**Estimated scope:** Medium

## Task 19: Channel WhatsApp

**Description:** `WhatsAppChannel` dengan penyedia terpilih (Open Question 3), template pesan, batas laju, fallback email. Fitur: F-NTF-01 (WA), F-NTF-02.

**Acceptance criteria:**

- [ ] Pesan instruksi bayar dan lunas terkirim ke nomor yang dinormalisasi (+62)
- [ ] Gagal kirim tercatat dan memicu fallback email
- [ ] Template bisa diubah admin

**Verification:**

- [ ] Tests pass: `php artisan test --filter=WhatsApp` (HTTP di-fake)
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: kirim ke nomor uji

**Dependencies:** Task 18, keputusan Open Question 3

**Files likely touched:**

- `app/Notifications/Channels/WhatsAppChannel.php`
- `config/whatsapp.php`
- `app/Support/PhoneNumber.php`

**Estimated scope:** Small

## Checkpoint: Dokumen dan Notifikasi

- [ ] Donasi lunas menghasilkan kuitansi, sertifikat, email, dan WhatsApp
- [ ] Review dengan manusia

---

# Phase 4: Admin

## Task 20: Layout admin dan dashboard

**Description:** `AdminLayout` (sidebar ciut, topbar), komponen `DataTable`, `StatCard`, grafik, dan dashboard. Fitur: F-ADM-01.

**Acceptance criteria:**

- [ ] Menu tampil sesuai permission peran
- [ ] Kartu ringkasan dan grafik 30 hari memakai data nyata
- [ ] `DataTable` mendukung sort, filter, paginasi server-side

**Verification:**

- [ ] Tests pass: `php artisan test --filter=AdminDashboard`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: login tiap peran, cek menu dan angka

**Dependencies:** Task 4, Task 9

**Files likely touched:**

- `resources/js/layouts/AdminLayout.tsx`
- `resources/js/components/admin/{DataTable,StatCard}.tsx`
- `app/Http/Controllers/Admin/DashboardController.php`
- `resources/js/pages/admin/Dashboard.tsx`

**Estimated scope:** Medium

## Task 21: Manajemen donasi

**Description:** Daftar dan detail donasi (filter, pencarian), riwayat status, kirim ulang notifikasi, unduh dokumen, refund dengan alasan, input donasi offline. Fitur: F-ADM-04, F-ADM-06, F-PAY-06.

**Acceptance criteria:**

- [ ] Filter status, program, metode, tanggal, pencarian nama/invoice/WA
- [ ] Refund mengurangi total program dan menulis ledger
- [ ] Donasi offline tercatat dengan `source=offline` dan ikut laporan
- [ ] Setiap perubahan tercatat di audit log

**Verification:**

- [ ] Tests pass: `php artisan test --filter=AdminDonation`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: refund dan input offline, cek total

**Dependencies:** Task 20

**Files likely touched:**

- `app/Http/Controllers/Admin/DonationController.php`
- `app/Services/Donation/RefundDonation.php`
- `resources/js/pages/admin/donations/{Index,Show,CreateOffline}.tsx`

**Estimated scope:** Medium

## Task 22: Penyaluran dana dan ledger

**Description:** CRUD penyaluran dengan bukti, validasi saldo per kategori dana, ledger keluar, opsi tampil publik. Fitur: F-ADM-07.

**Acceptance criteria:**

- [ ] Penyaluran melebihi saldo ditolak (kecuali Super Admin dengan alasan)
- [ ] Saldo per kategori dana = masuk - keluar, cocok dengan laporan
- [ ] Bukti foto/PDF tersimpan dan bisa ditampilkan di publik bila dipilih

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Distribution`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: salurkan dana dan cek saldo

**Dependencies:** Task 9, Task 20

**Files likely touched:**

- `app/Http/Controllers/Admin/DistributionController.php`
- `app/Services/Finance/RecordDistribution.php`
- `resources/js/pages/admin/distributions/{Index,Form}.tsx`

**Estimated scope:** Medium

## Task 23: Laporan dan ekspor

**Description:** Laporan donasi, penyaluran, rekap kategori dana, rekap donatur; ekspor Excel dan PDF. Fitur: F-ADM-08.

**Acceptance criteria:**

- [ ] Filter periode dan program
- [ ] Angka laporan sama dengan dashboard dan ledger
- [ ] Ekspor besar berjalan lewat queue dan menghasilkan tautan unduh

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Report`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: bandingkan hasil ekspor dengan data layar

**Dependencies:** Task 21, Task 22

**Files likely touched:**

- `app/Http/Controllers/Admin/ReportController.php`
- `app/Exports/*`
- `resources/js/pages/admin/reports/Index.tsx`

**Estimated scope:** Medium

## Task 24: Pengaturan situs

**Description:** Halaman pengaturan: identitas, kontak, rekening resmi, minimum donasi, masa berlaku, biaya layanan, teks ikrar, template pesan, tanda tangan/stempel. Fitur: F-ADM-12.

**Acceptance criteria:**

- [ ] Nilai tersimpan di tabel `settings` dan ter-cache, cache dibersihkan saat diubah
- [ ] Rahasia (kunci gateway/WA) tidak tampil di UI
- [ ] Perubahan tercatat di audit log

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Settings`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: ubah rekening dan lihat di footer/instruksi bayar

**Dependencies:** Task 20

**Files likely touched:**

- `app/Services/Settings.php`
- `app/Http/Controllers/Admin/SettingController.php`
- `resources/js/pages/admin/settings/Index.tsx`

**Estimated scope:** Medium

## Task 25: Pengguna dan peran

**Description:** CRUD pengguna admin, penetapan peran, aktif/nonaktif, reset password. Fitur: F-ADM-11.

**Acceptance criteria:**

- [ ] Super Admin terakhir tidak bisa dihapus atau dinonaktifkan
- [ ] Perubahan peran berlaku langsung
- [ ] Auditor tidak bisa mengubah data apa pun

**Verification:**

- [ ] Tests pass: `php artisan test --filter=AdminUser`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: uji akses per peran

**Dependencies:** Task 20

**Files likely touched:**

- `app/Http/Controllers/Admin/UserController.php`
- `app/Policies/*`
- `resources/js/pages/admin/users/{Index,Form}.tsx`

**Estimated scope:** Medium

## Task 26: Audit log

**Description:** Pasang spatie activitylog pada model sensitif dan halaman audit log read-only. Fitur: F-ADM-13.

**Acceptance criteria:**

- [ ] Donasi, program, penyaluran, pengaturan, pengguna tercatat (siapa, apa, sebelum/sesudah)
- [ ] Tidak ada aksi hapus log dari UI
- [ ] Filter berdasarkan pengguna, entitas, tanggal

**Verification:**

- [ ] Tests pass: `php artisan test --filter=ActivityLog`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: ubah program lalu cek log

**Dependencies:** Task 20

**Files likely touched:**

- `config/activitylog.php`
- `app/Models/*` (trait `LogsActivity`)
- `resources/js/pages/admin/audit/Index.tsx`

**Estimated scope:** Small

## Checkpoint: Admin

- [ ] Admin keuangan menjalankan alur harian (verifikasi, penyaluran, laporan) tanpa developer
- [ ] Review dengan manusia

---

# Phase 5: Publik dan Donatur

## Task 27: Admin CMS

**Description:** CRUD berita (kategori, tag, jadwal terbit), halaman statis, banner, FAQ, testimoni, laporan periodik. Fitur: F-CNT-01 sampai 04, F-TRN-02, F-ADM-10.

**Acceptance criteria:**

- [ ] Slug unik, status draft/terbit, jadwal terbit berjalan lewat scheduler
- [ ] Konten rich text disanitasi
- [ ] Banner hanya tayang dalam periodenya

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Cms`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: buat satu konten tiap jenis

**Dependencies:** Task 20

**Files likely touched:**

- `app/Http/Controllers/Admin/{Post,Page,Banner,Faq,Testimonial,Report}Controller.php`
- `resources/js/pages/admin/cms/*`
- migrasi konten

**Estimated scope:** Medium (pecah per jenis konten bila melampaui 5 file per sesi)

## Task 28: Publik beranda

**Description:** Beranda sesuai wireframe: hero, statistik count-up, kategori, program unggulan, cara berwakaf, ringkasan transparansi, ticker donasi, testimoni, berita, FAQ, CTA. Fitur: F-PUB-01, F-PUB-02.

**Acceptance criteria:**

- [ ] Semua data dinamis dari database, state kosong rapi
- [ ] Scroll reveal bertahap, hero tanpa layout shift
- [ ] Lighthouse Performance >= 85 (mobile, throttled)

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Home`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: bandingkan dengan wireframe dan jalankan Lighthouse

**Dependencies:** Task 8, Task 27

**Files likely touched:**

- `app/Http/Controllers/Public/HomeController.php`
- `resources/js/pages/public/Home.tsx`
- `resources/js/components/home/*`

**Estimated scope:** Medium

## Task 29: Transparansi dan laporan periodik

**Description:** Halaman `/transparansi` (total terkumpul/tersalurkan, saldo per kategori, grafik bulanan, daftar penyaluran, laporan unduhan) dan daftar donatur publik per program. Fitur: F-TRN-01, F-TRN-02, F-TRN-03.

**Acceptance criteria:**

- [ ] Angka sama dengan ledger
- [ ] Hanya penyaluran bertanda publik yang tampil
- [ ] Donatur anonim tampil sebagai "Hamba Allah", kontak tidak pernah tampil

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Transparency`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: periksa respons Inertia tidak berisi data pribadi

**Dependencies:** Task 22, Task 27

**Files likely touched:**

- `app/Http/Controllers/Public/TransparencyController.php`
- `resources/js/pages/public/Transparency.tsx`
- `resources/js/components/charts/*`

**Estimated scope:** Medium

## Task 30: Berita, halaman statis, FAQ, kontak

**Description:** Daftar dan detail berita, halaman statis, panduan wakaf/FAQ (accordion, pencarian), halaman kontak dengan form. Fitur: F-PUB-03, 04, 05.

**Acceptance criteria:**

- [ ] Berita draft atau terjadwal tidak tampil
- [ ] Form kontak tervalidasi, rate limited, masuk ke admin
- [ ] FAQ dapat dicari tanpa reload

**Verification:**

- [ ] Tests pass: `php artisan test --filter=PublicContent`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: jelajahi semua halaman di mobile dan desktop

**Dependencies:** Task 27

**Files likely touched:**

- `app/Http/Controllers/Public/{Post,Page,Contact}Controller.php`
- `resources/js/pages/public/{News,Page,Faq,Contact}.tsx`

**Estimated scope:** Medium

## Task 31: Dashboard donatur dan tautan donasi guest

**Description:** Area `/akun`: ringkasan, riwayat, detail, unduh kuitansi/sertifikat, profil, hapus akun (anonimisasi), tautkan donasi guest. Fitur: F-ACC-01 sampai 04.

**Acceptance criteria:**

- [ ] Donatur hanya melihat donasinya sendiri
- [ ] Donasi guest dengan nomor/email terverifikasi yang sama otomatis tertaut
- [ ] Hapus akun menganonimkan data pribadi tapi mempertahankan catatan keuangan

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Donor`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: donasi guest lalu daftar dengan kontak sama

**Dependencies:** Task 4, Task 16

**Files likely touched:**

- `app/Http/Controllers/Donor/*`
- `app/Services/Donation/LinkGuestDonations.php`
- `resources/js/pages/donor/*`

**Estimated scope:** Medium

---

# Phase 6: Penyelesaian

## Task 32: SEO, SSR, sitemap, structured data

**Description:** Aktifkan Inertia SSR untuk halaman publik, meta dinamis, Open Graph, sitemap.xml, robots.txt, JSON-LD. Fitur: F-SEO-01.

**Acceptance criteria:**

- [ ] Sumber halaman program berisi konten dan meta OG yang benar
- [ ] Pratinjau tautan WhatsApp menampilkan gambar dan judul program
- [ ] Sitemap memuat program, berita, halaman

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Seo`
- [ ] Build succeeds: `npm run build && npm run build:ssr`
- [ ] Manual check: `curl` halaman program, uji dengan debugger OG

**Dependencies:** Task 8, Task 28, Task 30

**Files likely touched:**

- `resources/js/ssr.tsx`
- `app/Http/Controllers/SitemapController.php`
- `resources/js/components/Seo.tsx`

**Estimated scope:** Medium

## Task 33: Polesan animasi dan aksesibilitas

**Description:** Rapikan seluruh animasi sesuai `docs/03-design-system.md` bagian 7, audit kontras, fokus keyboard, label form, `prefers-reduced-motion`.

**Acceptance criteria:**

- [ ] Tidak ada animasi yang menyebabkan layout shift (CLS < 0.1)
- [ ] Seluruh alur donasi bisa dijalankan hanya dengan keyboard
- [ ] Skor aksesibilitas Lighthouse >= 90 di halaman utama

**Verification:**

- [ ] Tests pass: `php artisan test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: uji dengan screen reader dasar dan reduced motion

**Dependencies:** Task 28, Task 12

**Files likely touched:**

- `resources/js/lib/motion.ts`
- `resources/js/components/**` (penyesuaian)
- `resources/css/app.css`

**Estimated scope:** Medium

## Task 34: Hardening keamanan dan anti-spam

**Description:** Cloudflare Turnstile di checkout/kontak, header keamanan (CSP, HSTS), rate limit menyeluruh, sanitasi, audit dependensi. Fitur: F-DON-09, bagian keamanan non-fungsional.

**Acceptance criteria:**

- [ ] Checkout menolak permintaan tanpa token Turnstile valid
- [ ] Header keamanan terpasang dan situs tetap berfungsi
- [ ] `composer audit` dan `npm audit` tanpa kerentanan tinggi/kritis

**Verification:**

- [ ] Tests pass: `php artisan test --filter=Security`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: pindai header dengan alat uji header

**Dependencies:** Task 10, Task 30

**Files likely touched:**

- `app/Http/Middleware/SecurityHeaders.php`
- `app/Rules/Turnstile.php`
- `config/cors.php`, `bootstrap/app.php`

**Estimated scope:** Medium

## Task 35: Pengujian alur kritis

**Description:** Tambah test Pest untuk keuangan (pelunasan, refund, ledger, webhook, otorisasi peran) dan E2E Playwright untuk donasi guest sampai lunas (manual dan gateway sandbox).

**Acceptance criteria:**

- [ ] Cakupan test pada service keuangan >= 90%
- [ ] E2E donasi guest lulus di Chromium dan viewport mobile
- [ ] Test berjalan di CI

**Verification:**

- [ ] Tests pass: `php artisan test` dan `npx playwright test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: laporan cakupan tinjau area merah

**Dependencies:** Task 14, Task 21

**Files likely touched:**

- `tests/Feature/Finance/*`
- `e2e/donation.spec.ts`
- `.github/workflows/ci.yml`

**Estimated scope:** Medium

## Task 36: Deployment, monitoring, backup

**Description:** Siapkan server produksi dan staging (Nginx, PHP-FPM, MySQL, Redis, Supervisor untuk queue dan SSR), Cloudflare, SSL, skrip deploy, Sentry, uptime check, backup harian terenkripsi dan uji restore.

**Acceptance criteria:**

- [ ] Deploy otomatis dari branch utama ke staging, manual approve ke produksi
- [ ] Queue dan scheduler hidup otomatis setelah reboot
- [ ] Restore backup berhasil diuji di staging
- [ ] Alert aktif untuk error, antrian macet, webhook gagal beruntun

**Verification:**

- [ ] Tests pass: `php artisan test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: simulasi deploy dan restore

**Dependencies:** Task 35

**Files likely touched:**

- `deploy/*` (skrip, konfigurasi Nginx/Supervisor)
- `.github/workflows/deploy.yml`
- `config/sentry.php`

**Estimated scope:** Medium

## Task 37: UAT dan go-live

**Description:** Uji penerimaan bersama pengurus yayasan, isi program awal, uji donasi nyata nominal kecil di produksi, pelatihan admin, panduan singkat, rencana rollback.

**Acceptance criteria:**

- [ ] Open Questions 1-10 di `tasks/plan.md` terjawab
- [ ] Donasi nyata kecil berhasil lunas, kuitansi dan sertifikat diterima, dana terlihat di rekening
- [ ] Minimal 2 admin yayasan berhasil menjalankan alur harian sendiri
- [ ] Persetujuan tertulis pengurus untuk go-live

**Verification:**

- [ ] Tests pass: `php artisan test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: daftar periksa go-live ditandatangani

**Dependencies:** Task 36

**Files likely touched:**

- `docs/admin-guide.md`
- `docs/go-live-checklist.md`

**Estimated scope:** Small

## Checkpoint: Complete

- [ ] Semua acceptance criteria terpenuhi
- [ ] Hal legal dan syariah dikonfirmasi yayasan
- [ ] Siap review akhir dan go-live

---

# Backlog Phase 2 (setelah go-live)

- [ ] Donasi berulang: skema `recurring_donations`, scheduler tagihan, pengingat, kelola di dashboard (F-DON-08, F-ACC-05)
- [ ] Fundraiser/referral: halaman penggalangan pribadi, atribusi donasi, leaderboard (F-FUN-01, F-FUN-02)
- [ ] Login Google
- [ ] Broadcast kabar program ke donatur terpilih (F-NTF-03, F-ADM-09)
- [ ] Integrasi dengan website utama / SPMB dan wakaf per unit sekolah
- [ ] Analitik lanjutan dan A/B test checkout
