# Daftar Tugas Implementasi Midtrans Snap & Webhook Callback (`tasks/todo.md`)

## Task 1: Konfigurasi Kredensial Midtrans & Migrasi Skema Kolom Snap

**Description:** Menambahkan konfigurasi environment Midtrans Sandbox ke `.env` dan `.env.example`, mendaftarkan konfigurasi `config/services.php`, serta membuat migrasi penambahan kolom `snap_token` dan `snap_redirect_url` pada tabel `donations`.

**Acceptance criteria:**

- [x] File `.env` memuat variabel `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION=false`, `MIDTRANS_IS_3DS=false`, `MIDTRANS_IS_SANITIZED=true`, dan `MIDTRANS_SNAP_URL`.
- [x] `config/services.php` menyediakan key `services.midtrans` dengan seluruh variabel terkait.
- [x] Tabel `donations` memiliki kolom `snap_token` dan `snap_redirect_url` yang dapat bernilai null.

**Verification:**

- [ ] Tests pass: `php artisan migrate`
- [ ] Build succeeds: `php artisan config:show services.midtrans`
- [ ] Manual check: Kolom `snap_token` muncul di skema tabel `donations`.

**Dependencies:** None

**Files likely touched:**

- `.env`
- `.env.example`
- `config/services.php`
- `database/migrations/2026_11_08_000003_add_midtrans_fields_to_donations_table.php`
- `app/Models/Donation.php`

**Estimated scope:** Small (5 files)

---

## Task 2: Service Backend Midtrans Snap API (`App\Services\MidtransService`)

**Description:** Membangun service class `MidtransService` yang membungkus pemanggilan API resmi Midtrans Snap (`POST /snap/v1/transactions`) menggunakan `Illuminate\Support\Facades\Http`, menyusun payload transaksi dengan prioritas kanal QRIS (`qris`, `gopay`, `shopeepay`) dan Virtual Account (BSI, BCA, BRI, BNI, Mandiri), serta mengembalikan `token` dan `redirect_url`.

**Acceptance criteria:**

- [x] Method `createSnapTransaction(Donation $donation, Program $program): array` mengirimkan request berautentikasi Basic Auth Server Key.
- [x] Payload transaksi mencakup `transaction_details`, `customer_details`, `item_details`, dan `enabled_payments` dengan QRIS di urutan utama.
- [x] Penanganan fallback gracefully ketika server Midtrans timeout/error tanpa memutus alur donasi lokal.

**Verification:**

- [ ] Tests pass: `APP_ENV=testing php artisan test --compact --filter=MidtransServiceTest`
- [ ] Manual check: Service mengembalikan token string valid saat diberikan payload donasi.

**Dependencies:** Task 1

**Files likely touched:**

- `app/Services/MidtransService.php`
- `tests/Unit/MidtransServiceTest.php`

**Estimated scope:** Small (2 files)

---

## Task 3: Integrasi Alur Checkout Backend (`DonationController`) & DTO Presenter

**Description:** Menghubungkan `MidtransService` ke dalam `DonationController::store`, menyimpan `snap_token` dan `snap_redirect_url` ke database saat donasi dibuat, memperbarui `WaqafPresenter` untuk menyertakan field tersebut pada response JSON dan prop Inertia, serta memperbarui tipe TypeScript `PublicDonationReceipt`.

**Acceptance criteria:**

- [x] Endpoint `POST /donasi` menghasilkan response receipt yang menyertakan `snapToken` dan `snapRedirectUrl`.
- [x] Model `Donation` menyimpan `snap_token` hasil response Midtrans.
- [x] Tipe TypeScript di `resources/js/types/waqaf.ts` memiliki field opsional `snapToken?: string;` dan `snapRedirectUrl?: string;`.

**Verification:**

- [ ] Tests pass: `npm run types:check && APP_ENV=testing php artisan test --compact --filter=DonationControllerTest`
- [ ] Manual check: Response JSON dari endpoint `POST /donasi` memiliki atribut `snapToken`.

**Dependencies:** Task 1, Task 2

**Files likely touched:**

- `app/Http/Controllers/DonationController.php`
- `app/Services/WaqafPresenter.php`
- `resources/js/types/waqaf.ts`

**Estimated scope:** Small (3 files)

---

## Checkpoint: Foundation & Backend Services

- [x] Database migrated & configured
- [x] Unit test MidtransService lulus
- [x] Endpoint `POST /donasi` sukses menghasilkan snap_token

---

## Task 4: Integrasi Frontend Midtrans Snap Popup di React (`checkout.tsx` & `status.tsx`)

**Description:** Memuat script `snap.js` Midtrans Sandbox secara dinamis menggunakan client key, menampilkan popup Snap otomatis begitu donasi disubmit di halaman Checkout atau Modal, dan menyediakan tombol "Bayar Sekarang via Midtrans (QRIS / VA)" di halaman Status Donasi (`/donasi/{code}`) jika donatur menutup popup sebelum pembayaran selesai.

**Acceptance criteria:**

- [x] Script `https://app.sandbox.midtrans.com/snap/snap.js` termuat dengan atribut `data-client-key`.
- [x] Setelah submit donasi, `window.snap.pay(token, ...)` terpanggil otomatis dan memunculkan pilihan QRIS dan VA di popup Midtrans.
- [x] Halaman `/donasi/{code}` menampilkan tombol bayar ulang Midtrans untuk transaksi yang masih pending dan memiliki token.

**Verification:**

- [ ] Build succeeds: `npm run build && npm run check`
- [ ] Manual check: Popup Snap Midtrans Sandbox terbuka di browser dan menampilkan opsi QRIS.

**Dependencies:** Task 3

**Files likely touched:**

- `resources/js/pages/public/donation/checkout.tsx`
- `resources/js/pages/public/donation/status.tsx`
- `resources/js/components/waqaf/donation-modal.tsx`

**Estimated scope:** Medium (3 files)

---

## Task 5: Webhook Callback Controller & Validasi Kriptografis SHA512

**Description:** Membuat `App\Http\Controllers\Api\MidtransWebhookController`, mengecualikan rute `api/webhooks/midtrans` dari CSRF di `bootstrap/app.php`, memvalidasi tanda tangan SHA512 (`hash_equals`), dan mengeksekusi state machine transaksi di `WaqafLedgerService` secara atomik saat status `settlement`/`capture` diterima.

**Acceptance criteria:**

- [x] Request webhook tanpa signature valid atau dengan signature palsu ditolak dengan HTTP 403.
- [x] Notifikasi status `settlement` otomatis mengubah donasi menjadi `paid`, menerbitkan sertifikat wakaf, dan menambah saldo program serta buku besar yayasan.
- [x] Notifikasi status `expire` mengubah donasi menjadi `expired`.
- [x] Idempoten: Webhook yang terkirim berulang kali untuk transaksi yang sudah `paid` tidak melipatgandakan saldo buku besar.

**Verification:**

- [ ] Tests pass: `APP_ENV=testing php artisan test --compact --filter=MidtransWebhookTest`
- [ ] Build succeeds: `php vendor/bin/pint --format agent`

**Dependencies:** Task 1, Task 2, Task 3

**Files likely touched:**

- `app/Http/Controllers/Api/MidtransWebhookController.php`
- `app/Services/MidtransService.php`
- `app/Services/WaqafLedgerService.php`
- `routes/api.php` atau `routes/web.php`
- `bootstrap/app.php`

**Estimated scope:** Medium (5 files)

---

## Task 6: Pengujian Otomatis Pest & Validasi Keamanan Komprehensif

**Description:** Menulis suite pengujian Pest (`MidtransPaymentAndWebhookTest`) yang menguji seluruh alur integrasi: mocking response Midtrans Snap, pengujian webhook settlement dengan valid signature SHA512, pengujian penolakan signature invalid, dan verifikasi mutasi atomik buku besar.

**Acceptance criteria:**

- [x] Seluruh skenario pengujian webhook Midtrans (settlement, capture, pending, expire, invalid signature) tercover.
- [x] Test suite pest berjalan 100% hijau tanpa regresi pada test yang sudah ada.

**Verification:**

- [ ] Tests pass: `APP_ENV=testing php artisan test --compact`

**Dependencies:** Task 4, Task 5

**Files likely touched:**

- `tests/Feature/MidtransPaymentAndWebhookTest.php`

**Estimated scope:** Small (1-2 files)

---

## Task 7: Dokumentasi & Panduan Pengujian Live dengan Tunneling ngrok

**Description:** Menyusun panduan praktis untuk user cara menjalankan ngrok tunnel (`ngrok http 8000` atau `ngrok http waqaf-yayasan-alfikririau.test:80`), mendaftarkan URL callback ke Midtrans Dashboard Sandbox (`Payment Notification URL`), dan melakukan uji bayar simulator QRIS Midtrans.

**Acceptance criteria:**

- [x] Panduan memuat URL endpoint notifikasi: `https://<subdomain-ngrok>.ngrok-free.app/api/webhooks/midtrans`.
- [x] Panduan memuat tautan simulator resmi Midtrans untuk scan bayar QRIS Sandbox.

**Verification:**

- [ ] Manual check: Instruksi jelas, ringkas, dan langsung dapat dieksekusi.

**Dependencies:** Task 5, Task 6

**Files likely touched:**

- `docs/midtrans-webhook-guide.md` (atau laporan ringkas di chat)

**Estimated scope:** Small (1 file)

---

## Checkpoint: Complete

- [ ] Seluruh 7 Task selesai dan terverifikasi
- [ ] Pest test lulus 100%
- [ ] Siap untuk tunneling ngrok dari user
