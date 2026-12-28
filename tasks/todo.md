# Daftar Tugas Perbaikan Sistem Pra-Produksi (Poin 1-5) (`tasks/todo.md`)

## Task 1: Penerbitan Nomor Sertifikat / Tanda Terima Otomatis Akad Infaq

**Description:** Memperbaiki logika penerbitan kode sertifikat di `WaqafLedgerService::updateDonationStatus()` agar donasi dengan akad `infaq` otomatis mendapatkan format nomor resmi `SAI/UPZ-AF/2026/{suffix}` saat status berubah menjadi `paid`, melengkapi format `SAW/BW-AF/2026/{suffix}` untuk akad `wakaf`.

**Acceptance criteria:**
- [x] Transisi status donasi infaq menjadi `paid` via `updateDonationStatus` menghasilkan `certificate_code` diawali `SAI/UPZ-AF/2026/`.
- [x] Transisi status donasi wakaf tetap menghasilkan `certificate_code` diawali `SAW/BW-AF/2026/`.
- [x] Pengujian Pest untuk mutasi status infaq dan wakaf terverifikasi lulus.

**Verification:**
- [x] Tests pass: `php artisan test --compact --filter=BackendWaqafSecurityAndCrudTest`

**Dependencies:** None

**Files likely touched:**
- `app/Services/WaqafLedgerService.php`
- `tests/Feature/BackendWaqafSecurityAndCrudTest.php`

**Estimated scope:** Small (2 files)

---

## Task 2: Proteksi & Verifikasi Klaim Invoice Guest di Dashboard Donatur

**Description:** Mengamankan endpoint `POST /dashboard/link-donation` di `DonorDashboardController` agar mencocokkan nomor WhatsApp invoice (`normalized_phone`) dengan nomor telepon profil donatur yang login atau nomor verifikasi yang dikirimkan. Sekaligus memperbaiki bug double-toast di `resources/js/pages/dashboard.tsx` saat request mengembalikan status 422.

**Acceptance criteria:**
- [x] Donatur dapat menautkan invoice jika nomor WhatsApp invoice cocok dengan nomor WhatsApp profil akunnya atau email terdaftar.
- [x] Donatur dapat menyertakan nomor verifikasi WhatsApp pada request jika profil akun belum memiliki nomor WhatsApp.
- [x] Penautan ditolak dengan HTTP 422 jika nomor WhatsApp tidak cocok dengan nomor donasi pada invoice.
- [x] Penanganan error di `resources/js/pages/dashboard.tsx` menghentikan proses (`return`) pada status 422/403 tanpa memicu notifikasi sukses palsu.

**Verification:**
- [x] Tests pass: `php artisan test --compact --filter=BackendWaqafSecurityAndCrudTest`
- [x] Manual check: Form klaim invoice di dashboard menolak invoice dengan nomor WhatsApp yang tidak cocok.

**Dependencies:** None

**Files likely touched:**
- `app/Http/Controllers/DonorDashboardController.php`
- `resources/js/pages/dashboard.tsx`
- `tests/Feature/BackendWaqafSecurityAndCrudTest.php`

**Estimated scope:** Small (3 files)

---

## Checkpoint: Backend Domain Logic

- [x] Seluruh test backend pada `BackendWaqafSecurityAndCrudTest` lulus 100%.

---

## Task 3: Generator QR Code Offline/Lokal pada Render Canvas Sertifikat

**Description:** Menggantikan fetch eksternal `https://api.qrserver.com/...` pada `resources/js/lib/certificate-renderer.ts` dengan pembuatan QR Code client-side offline menggunakan library `qrcode`.

**Acceptance criteria:**
- [x] Sertifikat Apresiasi Wakaf/Infaq memuat QR Code verifikasi resmi tanpa melakukan panggilan jaringan eksternal ke `api.qrserver.com`.
- [x] Proses unduh Sertifikat PNG HD (2400 x 1700 px) tetap berjalan seketika saat browser dalam mode offline.
- [x] Type check TypeScript lulus tanpa warning (`npm run types:check`).

**Verification:**
- [x] Tests pass: `npm run types:check`
- [x] Manual check: Unduh sertifikat menghasilkan gambar PNG yang memuat kotak QR Code tajam dan utuh.

**Dependencies:** None

**Files likely touched:**
- `resources/js/lib/certificate-renderer.ts`

**Estimated scope:** Small (1 file)

---

## Task 4: Sentralisasi Admin API Client & Penanganan Error Responsif di Admin Panel

**Description:** Membuat modul bersama `resources/js/lib/admin-api.ts` untuk request admin terautentikasi dan mengintegrasikannya ke 7 halaman admin (`dashboard.tsx`, `donations.tsx`, `cms.tsx`, `programs.tsx`, `distributions.tsx`, `settings.tsx`, `users.tsx`) dengan penanganan error responsif (*no silent fail*, *no premature success toast*).

**Acceptance criteria:**
- [x] Modul `resources/js/lib/admin-api.ts` menyediakan fungsi `sendAdminJson<T>()` yang mem-parsing respons sukses dan error JSON backend.
- [x] Aksi admin (simpan/hapus program, donasi, penyaluran, banner, faq, user, rekening) menunggu respons server sebelum menampilkan notifikasi.
- [x] Jika server menolak dengan HTTP 422/403/500, tampilkan `toast.error(message)` dan batalkan perubahan state lokal.
- [x] Notifikasi `toast.success` hanya muncul setelah server mengonfirmasi penyimpanan berhasil.

**Verification:**
- [x] Tests pass: `npm run types:check`
- [x] Build succeeds: `npm run build`

**Dependencies:** None

**Files likely touched:**
- `resources/js/lib/admin-api.ts` (baru)
- `resources/js/pages/admin/dashboard.tsx`
- `resources/js/pages/admin/donations.tsx`
- `resources/js/pages/admin/cms.tsx`
- `resources/js/pages/admin/programs.tsx`
- `resources/js/pages/admin/distributions.tsx`
- `resources/js/pages/admin/settings.tsx`
- `resources/js/pages/admin/users.tsx`

**Estimated scope:** Medium (8 files)

---

## Task 5: Pembersihan File Residu & Kode Mati

**Description:** Menghapus file biner 327 KB `waqaf_yayasan_alfikririau` di root proyek, menghapus file boilerplate `resources/js/pages/welcome.tsx`, dan membersihkan referensinya di `resources/js/app.tsx`.

**Acceptance criteria:**
- [x] File biner `waqaf_yayasan_alfikririau` terhapus dari repositori.
- [x] File `resources/js/pages/welcome.tsx` terhapus.
- [x] `resources/js/app.tsx` bersih dari referensi `welcome.tsx`.
- [x] Full test suite dan build aset berjalan sukses.

**Verification:**
- [x] Tests pass: `php artisan test --compact`
- [x] Build succeeds: `npm run build && npm run types:check`

**Dependencies:** Tasks 1-4

**Files likely touched:**
- `waqaf_yayasan_alfikririau` (hapus)
- `resources/js/pages/welcome.tsx` (hapus)
- `resources/js/app.tsx`

**Estimated scope:** Small (3 files)

---

## Checkpoint: Final Verification

- [x] Seluruh test Pest lulus 100% (79 passed, 9 skipped, 454 assertions).
- [x] TypeScript check (`tsc --noEmit`) lulus tanpa error.
- [x] Build aset Vite (`npm run build`) sukses tanpa warning.
- [x] Format PHP (`vendor/bin/pint --dirty --format agent`) lulus 100%.
- [x] Fitur demo tetap berfungsi normal.
