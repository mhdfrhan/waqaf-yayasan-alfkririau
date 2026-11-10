# Implementation Plan: Integrasi Payment Gateway Midtrans Snap (Sandbox QRIS, VA & Webhook Callback)

## Overview

Mengintegrasikan gerbang pembayaran resmi **Midtrans Snap** (mode Sandbox) ke dalam alur donasi platform Yayasan Wakaf Islam Al-Fikri Riau. Integrasi ini memungkinkan donatur menunaikan wakaf/infaq menggunakan antarmuka pembayaran resmi (popup Snap) dengan dukungan pembayaran instan QRIS (GoPay, ShopeePay, seluruh aplikasi perbankan/e-wallet berstandar QRIS) dan Virtual Account (BSI, BCA, BRI, BNI, Mandiri). Sistem dilengkapi endpoint Webhook Notification (`POST /api/webhooks/midtrans`) yang tervalidasi secara kriptografis menggunakan algoritma `SHA512` untuk memperbarui status transaksi secara atomik dan mengeksekusi penambahan saldo buku besar di MySQL secara real-time.

---

## Kredensial & Konfigurasi Sandbox

Berdasarkan spesifikasi yang diberikan:

- `MIDTRANS_SERVER_KEY`: `SB-Mid-server-96mxeaxXw6-iExhuekozaiWv`
- `MIDTRANS_CLIENT_KEY`: `SB-Mid-client-Cz13DffkKurAf5s7`
- `MIDTRANS_IS_PRODUCTION`: `false`
- `MIDTRANS_IS_3DS`: `false`
- `MIDTRANS_IS_SANITIZED`: `true`
- `MIDTRANS_SNAP_URL`: `https://app.sandbox.midtrans.com/snap/snap.js`
- `SNAP_API_BASE_URL`: `https://app.sandbox.midtrans.com/snap/v1`

---

## Architecture & Security Decisions

1. **Komunikasi REST API Native (`Illuminate\Support\Facades\Http`)**:
    - Menggunakan klien HTTP bawaan Laravel dengan autentikasi `Basic` (`base64_encode($serverKey . ':')`), timeout 15 detik, dan automatic retry 2x. Pendekatan ini menghindari ketergantungan library pihak ketiga yang usang dan memberi kendali penuh atas request/response lifecycle.
2. **Skema Pembayaran & QRIS Prioritas**:
    - Parameter `enabled_payments` pada payload Snap:
      `['qris', 'gopay', 'shopeepay', 'bca_va', 'bni_va', 'bri_va', 'echannel', 'permata_va', 'cimb_va']`.
    - QRIS disetel aktif di baris pertama opsi pembayaran sehingga langsung tampil jelas saat popup Snap terbuka di layar desktop maupun smartphone.
3. **Penyimpanan Token & URL Snap pada Database**:
    - Menambahkan kolom `snap_token` (`string(100)->nullable()`) dan `snap_redirect_url` (`text()->nullable()`) pada tabel `donations`.
    - Hal ini memungkinkan donatur yang sempat menutup popup pembayaran dapat membuka kembali Snap pembayaran di halaman `/donasi/{code}` tanpa perlu membuat transaksi duplikat.
4. **Keamanan Webhook Notification & Verifikasi Tanda Tangan SHA512**:
    - Formula Signature Midtrans resmi:
      $$\text{Signature} = \text{hash('sha512', } \text{order\_id} + \text{status\_code} + \text{gross\_amount} + \text{server\_key} \text{)}$$
    - Request callback diverifikasi menggunakan `hash_equals()` untuk mencegah _timing attacks_.
    - Rute `api/webhooks/midtrans` dikecualikan dari proteksi CSRF pada `bootstrap/app.php` (`validateCsrfTokens(except: ['api/webhooks/midtrans'])`).
5. **Transisi Status Atomik (`WaqafLedgerService`)**:
    - Ketika Midtrans mengirim notifikasi `settlement` atau `capture` (dengan `fraud_status === 'accept'`):
        - Transaksi dikunci dengan `lockForUpdate()` di dalam `DB::transaction()`.
        - Status donasi berubah menjadi `paid` dan `paid_at` diisi waktu penyelesaian.
        - Nomor Sertifikat Wakaf resmi (`SAW/BW-AF/2026/XXXXXX`) diterbitkan otomatis.
        - `collected_amount` dan `donor_count` program terkait bertambah secara atomik.
        - Audit log tercatat otomatis untuk transparansi.
    - Status `expire` mengubah donasi menjadi `expired`.
    - Status `cancel` atau `deny` mengubah donasi menjadi `failed`.

---

## Task List

### Phase 1: Konfigurasi Lingkungan, Services Config & Migrasi Skema

- [x] **Task 1**: Konfigurasi Kredensial Midtrans di `.env`, `config/services.php`, dan migrasi field `snap_token` serta `snap_redirect_url` pada tabel `donations`.

### Checkpoint: Foundation

- [x] Database migration berjalan bersih, konfigurasi `config('services.midtrans')` terbaca valid.

### Phase 2: Service Backend Midtrans & Integrasi Checkout

- [x] **Task 2**: Buat `App\Services\MidtransService` untuk komunikasi Snap API (`createTransaction`) dengan payload QRIS dan VA lengkap.
- [x] **Task 3**: Integrasikan `MidtransService` ke `DonationController::store` dan perbarui DTO `PublicDonationReceipt` di `WaqafPresenter.php` serta kontrak TypeScript `resources/js/types/waqaf.ts`.
- [x] **Task 4**: Integrasikan script Snap JS dan modal popup pembayaran Midtrans di halaman frontend React (`donation-modal.tsx` dan `public/donation/status.tsx`).

### Checkpoint: Core Features

- [x] Donasi baru dari frontend berhasil mendapatkan `snap_token` riil dari server Sandbox Midtrans dan popup Snap menampilkan QRIS.

### Phase 3: Webhook Notification Callback & Pengujian Keamanan

- [x] **Task 5**: Buat `App\Http\Controllers\Api\MidtransWebhookController`, daftarkan rute `POST /api/webhooks/midtrans`, kecualikan dari proteksi CSRF di `bootstrap/app.php`, dan hubungkan ke `WaqafLedgerService`.
- [x] **Task 6**: Tulis pengujian otomatis Pest (`MidtransPaymentAndWebhookTest`) untuk memvalidasi pembuatan Snap token, penolakan signature palsu, dan transisi status atomik `settlement`/`expire`.
- [x] **Task 7**: Siapkan dokumentasi instruksi pengujian lokal via tunneling ngrok untuk pengujian live webhook oleh user.

### Checkpoint: Complete

- [x] Seluruh pengujian Pest lulus 100%, linter/typecheck lolos, dan panduan ngrok siap digunakan.

---

## Risks and Mitigations

| Risk                                                                                              | Impact     | Mitigation                                                                                                                                                            |
| :------------------------------------------------------------------------------------------------ | :--------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spoofed Webhook Notification** (Pihak luar memalsukan callback lunas)                           | **High**   | Wajib memverifikasi tanda tangan kriptografis SHA512 `order_id + status_code + gross_amount + server_key` dengan `hash_equals()`.                                     |
| **Duplicate Webhook Delivery** (Midtrans mengirim webhook berulang kali / at-least-once delivery) | **Medium** | Desain idempoten pada `WaqafLedgerService`: jika status donasi sudah `paid`, notifikasi duplikat diabaikan dengan aman tanpa menambah saldo ganda.                    |
| **User Menutup Popup Snap Sebelum Bayar**                                                         | **Low**    | `snap_token` disimpan permanen di database sehingga tombol _"Bayar Sekarang via Midtrans"_ di halaman status `/donasi/{code}` dapat membuka kembali popup pembayaran. |
| **Sandbox Rate-Limit / Koneksi Lambat**                                                           | **Low**    | Gunakan timeout 15s dan retry policy 2x dengan logging lengkap saat komunikasi HTTP ke endpoint Snap.                                                                 |

---

## Open Questions

- Tidak ada pertanyaan terbuka; spesifikasi API keys, skema QRIS prioritas, dan metode callback telah lengkap.
