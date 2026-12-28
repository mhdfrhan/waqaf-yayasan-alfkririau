# Implementation Plan: Penyempurnaan Sistem & Perbaikan Bug Pra-Produksi (Poin 1-5)

## Overview

Rencana implementasi perbaikan sistem pra-produksi tahap demo untuk menyempurnakan keandalan, integritas data, dan penanganan error pada Platform Wakaf & Infaq Yayasan Wakaf Islam Al-Fikri Riau. Seluruh perbaikan ini **mempertahankan fitur demo secara utuh** (demo login, simulator status, mock fallbacks tetap berfungsi normal).

---

## Architecture & Logic Decisions

1. **Penerbitan Kode Sertifikat Otomatis per Akad (`WaqafLedgerService`)**:
   - Di method `updateDonationStatus()`, tambahkan logika prefix otomatis:
     - Akad Wakaf: `SAW/BW-AF/2026/{suffix}`
     - Akad Infaq: `SAI/UPZ-AF/2026/{suffix}`
   - Memastikan saat status donasi berubah menjadi `paid` (baik via webhook Midtrans maupun tombol verifikasi admin), kedua akad syariah selalu memiliki nomor tanda terima resmi.

2. **Generator QR Code Lokal/Offline di Sisi Klien (`certificate-renderer.ts`)**:
   - Menghapus ketergantungan fetch eksternal ke `https://api.qrserver.com/...`.
   - Menggunakan library `qrcode` (sudah terinstal dan tervalidasi di node_modules) untuk menghasilkan Data URL secara lokal di memori browser via `QRCode.toDataURL()`.
   - Menjamin proses render Sertifikat Apresiasi Wakaf/Infaq (PNG 300 DPI) berjalan instan 100% tanpa risiko blank saat offline atau koneksi internet lambat.

3. **Sentralisasi Admin API Client & Error Handling Responsif (`admin-api.ts`)**:
   - Membuat utilitas bersama `resources/js/lib/admin-api.ts` yang menangani pembacaan cookie `XSRF-TOKEN`, pengiriman payload JSON, dan parsing respons backend yang terstruktur (`{ ok: boolean, data?: T, message?: string }`).
   - Memperbaiki seluruh halaman admin (`donations.tsx`, `cms.tsx`, `programs.tsx`, `distributions.tsx`, `settings.tsx`, `users.tsx`) agar menunggu (`await`) respons server.
   - Menghilangkan *optimistic false toast*: jika server mengembalikan error (misal 422 validasi / 403 izin / batas saldo), tampilkan `toast.error(message)` dan batalkan perubahan state lokal. Jika sukses, baru tampilkan `toast.success()`.

4. **Proteksi & Validasi Klaim Invoice Guest (`DonorDashboardController` & `dashboard.tsx`)**:
   - Menambahkan verifikasi kecocokan nomor telepon: invoice hanya dapat diklaim jika `normalized_phone` invoice cocok dengan nomor telepon akun donatur yang sedang login, atau pengguna menyertakan nomor WhatsApp yang sesuai.
   - Memperbaiki bug kontrol alur di `resources/js/pages/dashboard.tsx` (bug *double toast* di mana pesan error 422 langsung tertimpa pesan sukses palsu karena ketiadaan `return`).

5. **Pembersihan Residu & Kode Mati**:
   - Menghapus file biner 327 KB `waqaf_yayasan_alfikririau` di root proyek.
   - Menghapus file boilerplate starter kit `resources/js/pages/welcome.tsx` dan membersihkan referensinya di `resources/js/app.tsx`.

---

## Task List

### Phase 1: Backend Domain Logic & Security (Poin 1 & 4)
- [ ] **Task 1**: Perbaikan nomor sertifikat akad infaq di `WaqafLedgerService::updateDonationStatus` & unit/feature test.
- [ ] **Task 2**: Proteksi verifikasi nomor WhatsApp pada klaim invoice donasi guest di `DonorDashboardController` & perbaikan bug alur di `dashboard.tsx`.

### Checkpoint: Backend & Domain
- [ ] Pest test lulus 100% (`php artisan test`).

### Phase 2: Frontend Reliability & Admin Error Handling (Poin 2 & 3)
- [ ] **Task 3**: Generator QR Code lokal offline pada render Canvas sertifikat (`certificate-renderer.ts`).
- [ ] **Task 4**: Utilitas terpusat `admin-api.ts` dan penanganan error responsif di 6 modul panel admin.

### Phase 3: Cleanup & Verifikasi (Poin 5)
- [ ] **Task 5**: Pembersihan file residu (`waqaf_yayasan_alfikririau` & `welcome.tsx`), typecheck, dan full build.

### Checkpoint: Complete
- [ ] Seluruh pengujian otomatis Pest lulus.
- [ ] `npm run types:check` dan `npm run build` sukses tanpa error.

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Klaim donasi gagal bagi wakif lama tanpa nomor telepon di profil** | Medium | Izinkan request menyertakan `phone` verifikasi jika profil akun belum memiliki nomor telepon. |
| **Paket `qrcode` memperbesar ukuran bundle client** | Low | Tree-shaken hanya modul `toDataURL` yang ringan (~20KB) dan hanya dievaluasi saat user klik unduh sertifikat. |
| **Admin form error rollback membingungkan input user** | Low | Modal admin tetap terbuka saat error 422 sehingga user dapat langsung memperbaiki field yang keliru. |
