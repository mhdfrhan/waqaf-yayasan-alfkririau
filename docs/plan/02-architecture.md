# 02. Arsitektur Teknis

## 1. Stack

| Lapisan   | Pilihan                                                                 | Alasan                                                   |
| --------- | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| Backend   | Laravel (versi stabil terbaru saat proyek dimulai)                      | Ekosistem lengkap: queue, scheduler, policy, validasi    |
| Frontend  | React + TypeScript via Inertia.js                                       | Satu codebase, tanpa API terpisah untuk halaman internal |
| SSR       | Inertia SSR (Node) untuk halaman publik                                 | SEO dan pratinjau tautan WhatsApp                        |
| Database  | MySQL 8                                                                 | Sesuai kebutuhan                                         |
| Styling   | Tailwind CSS + shadcn/ui (Radix)                                        | Cepat, konsisten, mudah ditema dari warna logo           |
| Animasi   | Motion (Framer Motion)                                                  | Transisi smooth, deklaratif                              |
| Ikon      | Lucide React                                                            | Ringan, konsisten                                        |
| Grafik    | Recharts                                                                | Dashboard dan transparansi                               |
| Form      | Inertia `useForm` + Zod (opsional untuk validasi klien)                 | Validasi server tetap sumber kebenaran                   |
| Rich text | Tiptap                                                                  | Editor deskripsi program dan berita                      |
| Peran     | spatie/laravel-permission                                               | Role dan permission granular                             |
| Media     | spatie/laravel-medialibrary                                             | Konversi gambar WebP, koleksi per model                  |
| PDF       | barryvdh/laravel-dompdf atau Browsershot                                | Kuitansi dan sertifikat                                  |
| Excel     | maatwebsite/excel                                                       | Ekspor laporan                                           |
| Audit     | spatie/laravel-activitylog                                              | Audit log                                                |
| Queue     | Redis (atau driver database di awal) + Supervisor                       | Notifikasi dan PDF di background                         |
| Test      | Pest + Laravel testing, Playwright untuk alur donasi (P1)               |                                                          |
| Kualitas  | Laravel Pint, ESLint, Prettier, TypeScript strict                       |                                                          |
| Deploy    | VPS (Nginx, PHP-FPM, MySQL, Redis, Node untuk SSR), Cloudflare di depan |                                                          |

Starter: Laravel React starter kit (Inertia + React + TypeScript) lalu disesuaikan. Untuk panel admin tidak memakai Filament/Nova agar desain dan UX konsisten dengan situs publik.

## 2. Struktur Folder (garis besar)

```
app/
  Enums/                 DonationStatus, PaymentMethod, ProgramType, FundCategory, ...
  Http/
    Controllers/
      Public/            Home, Program, Donation, Transparency, News, Page
      Donor/             Dashboard, Profile, DonationHistory
      Admin/             Dashboard, Program, Donation, Verification, Distribution, Report, ...
      Webhook/           PaymentWebhookController
    Middleware/
    Requests/            FormRequest per aksi
  Models/
  Policies/
  Services/
    Donation/            CreateDonation, MarkAsPaid, ExpireDonations
    Payment/             PaymentGateway (interface), MidtransGateway, ManualTransfer
    Document/            ReceiptGenerator, CertificateGenerator
    Notification/        WhatsAppChannel, templates
    Report/
  Jobs/
  Notifications/
  Console/Commands/
database/
  migrations/ seeders/ factories/
resources/js/
  app.tsx  ssr.tsx
  layouts/               PublicLayout, DonorLayout, AdminLayout
  pages/
    public/ donor/ admin/ auth/
  components/
    ui/                  shadcn + komponen dasar
    program/ donation/ admin/ charts/ motion/
  lib/                   format rupiah, tanggal, helper
  types/
tests/
  Feature/ Unit/
```

Aturan: logika bisnis di `Services` (atau Action class), controller tipis, status donasi hanya berubah lewat satu service.

## 3. Model Data (MySQL)

Semua nominal: `unsignedBigInteger` dalam rupiah (tanpa desimal). Semua tabel utama memakai `id` bigint, `created_at`, `updated_at`; tabel konten memakai `deleted_at` (soft delete) bila perlu. Koma di bawah menandakan indeks penting.

### Pengguna

- **users**: id, name, email (unique, nullable), phone (unique, nullable), password, email_verified_at, phone_verified_at, avatar, is_active, last_login_at.
- **roles / permissions / model_has_roles ...**: dari spatie permission.

### Program

- **program_categories**: id, name, slug, icon, sort_order.
- **programs**: id, category_id, title, slug (unique), type (`waqf_money`, `waqf_building`, `waqf_package`, `infaq`), fund_category (`waqf`, `infaq`, `operational`), summary, description (longtext), location, target_amount (nullable untuk open-ended), collected_amount (cache), donor_count (cache), start_date, end_date (nullable), min_amount, allow_custom_amount, ujrah_percent (decimal 4,2), status (`draft`, `active`, `completed`, `ended`, `archived`), is_featured, sort_order, meta_title, meta_description, created_by. Indeks: status+is_featured, slug, end_date.
- **program_packages**: id, program_id, label, amount, description, icon, sort_order, is_active.
- **program_updates**: id, program_id, title, body, published_at, created_by.
- **program_documents**: id, program_id, title, file_path, is_public.
- Gambar via medialibrary (`media`).

### Donasi dan Pembayaran

- **donations**: id, invoice_no (unique), program_id, package_id (nullable), user_id (nullable), donor_name, donor_phone, donor_email, is_anonymous, on_behalf_of (nullable), prayer (text, nullable), quantity, base_amount, unique_code, fee_amount, total_amount, status (`pending`, `paid`, `expired`, `failed`, `refunded`), source (`web`, `admin`, `offline`, `recurring`), fundraiser_id (nullable, P2), recurring_id (nullable, P2), ikrar_accepted_at, ip_address, user_agent, paid_at, expired_at. Indeks: status+paid_at, program_id+status, donor_phone, invoice_no.
- **payments**: id, donation_id, method (`va_bca`, `va_bni`, `va_bri`, `va_mandiri`, `va_permata`, `qris`, `gopay`, `shopeepay`, `bank_transfer_manual`, ...), gateway (`midtrans`, `manual`), gateway_ref (unique per gateway, nullable), payment_code (nomor VA / URL QR), amount, status (`pending`, `settlement`, `expired`, `failed`), expired_at, paid_at, raw_response (json).
- **payment_webhook_logs**: id, gateway, payload (json), signature_valid (bool), processed_at, error. Dipakai untuk audit dan debugging.
- **manual_transfer_proofs**: id, donation_id, bank_name, account_name, proof_path, status (`pending`, `approved`, `rejected`), reviewed_by, reviewed_at, reject_reason.
- **donation_status_histories**: id, donation_id, from_status, to_status, actor_type, actor_id, note, created_at.

### Dokumen

- **documents**: id, donation_id, type (`receipt`, `certificate`), code (unique, untuk verifikasi QR), file_path, generated_at.

### Penyaluran dan Keuangan

- **distributions**: id, program_id, fund_category, amount, distributed_at, recipient, description, is_public, created_by. Bukti via medialibrary.
- **fund_ledgers** (opsional tapi dianjurkan): id, fund_category, direction (`in`, `out`), amount, source_type, source_id, balance_after, occurred_at. Diisi otomatis dari donasi lunas, refund, dan penyaluran supaya saldo per kategori dana tidak dihitung ulang dari nol dan mudah diaudit.
- **periodic_reports**: id, title, period_label, file_path, published_at.

### Konten

- **posts**: id, category_id, title, slug, excerpt, body, thumbnail, status, published_at, author_id, meta_title, meta_description.
- **post_categories**, **tags**, **post_tag**.
- **pages**: id, title, slug, body, is_published.
- **banners**: id, title, subtitle, image_path, link_url, sort_order, starts_at, ends_at, is_active.
- **faqs**: id, category, question, answer, sort_order, is_active.
- **testimonials**: id, name, photo, quote, is_visible.
- **contact_messages**: id, name, phone, email, message, handled_at.

### Sistem

- **settings**: key (unique), value (json), group. Untuk data non-rahasia (rekening, teks ikrar, minimum donasi, dsb.).
- **notification_logs**: id, channel, recipient, template, payload, status, error, sent_at.
- **activity_log**: dari spatie activitylog.
- **jobs, failed_jobs, cache, sessions**: bawaan Laravel.

### Phase 2

- **recurring_donations**: id, user_id, program_id, amount, day_of_month, status, next_run_at, ended_at.
- **fundraisers**: id, user_id, program_id, code (unique), title, story, personal_target, status.

### Relasi inti (ringkas)

```
users 1-n donations n-1 programs 1-n program_packages
donations 1-n payments
donations 1-1 manual_transfer_proofs (aktif)
donations 1-n documents
programs 1-n program_updates
programs 1-n distributions
```

## 4. State Machine Donasi

```
pending --(bayar sukses / manual disetujui)--> paid
pending --(lewat batas waktu)---------------> expired
pending --(gateway gagal)-------------------> failed
paid    --(admin refund)--------------------> refunded
expired --(donatur buat ulang)--> donasi baru (donasi lama tetap expired)
```

Aturan:

- Hanya service `MarkDonationAsPaid` yang boleh mengubah ke `paid`, di dalam satu DB transaction yang: mengunci baris donasi (`lockForUpdate`), memastikan belum `paid`, mencatat history, menaikkan `collected_amount` dan `donor_count` program, menulis ledger, lalu men-dispatch job dokumen dan notifikasi **setelah commit**.
- Program otomatis menjadi `completed` bila `collected_amount >= target_amount` (kecuali admin mengizinkan melebihi target).
- `collected_amount` hanyalah cache; selalu bisa dihitung ulang dari donasi `paid` lewat command `programs:recalculate`.

## 5. Integrasi Pembayaran

Interface:

```php
interface PaymentGateway {
    public function createCharge(Donation $donation, string $method): PaymentCharge;
    public function verifyWebhook(Request $request): bool;
    public function parseWebhook(Request $request): PaymentNotification;
}
```

Implementasi awal: `MidtransGateway` (alternatif: Xendit, Duitku, Tripay) dan `ManualTransfer`. Pilihan gateway final menunggu keputusan yayasan (lihat Open Questions di `tasks/plan.md`).

Webhook `POST /webhooks/payment/{gateway}`:

1. Simpan payload ke `payment_webhook_logs`.
2. Verifikasi signature, tolak jika salah (HTTP 401/403).
3. Cari payment lewat `gateway_ref`; jika tidak ditemukan, catat dan balas 200 agar tidak di-retry terus.
4. Jika status sudah final, balas 200 tanpa efek (idempotent).
5. Jika `settlement`, panggil `MarkDonationAsPaid`.
6. Pengecekan jumlah: nominal webhook harus sama dengan `total_amount`; jika beda, tandai untuk review manual.

Scheduler:

- Tiap 5 menit: `donations:expire-pending`.
- Tiap jam: pengingat WhatsApp untuk donasi yang hampir kedaluwarsa.
- Harian: backup database, `programs:recalculate`, pembersihan file sementara.

## 6. Rute (garis besar)

### Publik

| Method | URL                           | Keterangan                       |
| ------ | ----------------------------- | -------------------------------- |
| GET    | `/`                           | Beranda                          |
| GET    | `/program`                    | Katalog                          |
| GET    | `/program/{slug}`             | Detail                           |
| GET    | `/program/{slug}/donasi`      | Checkout (stepper)               |
| POST   | `/donasi`                     | Buat donasi + charge             |
| GET    | `/donasi/{invoice}`           | Halaman instruksi bayar / status |
| POST   | `/donasi/{invoice}/bukti`     | Unggah bukti transfer manual     |
| GET    | `/cek-donasi`                 | Cek status                       |
| GET    | `/transparansi`               | Laporan publik                   |
| GET    | `/berita`, `/berita/{slug}`   | Berita                           |
| GET    | `/halaman/{slug}`             | Halaman statis                   |
| GET    | `/verifikasi/{code}`          | Verifikasi dokumen               |
| POST   | `/webhooks/payment/{gateway}` | Callback gateway (tanpa CSRF)    |

### Donatur (login)

`/akun`, `/akun/donasi`, `/akun/donasi/{invoice}`, `/akun/profil`, `/akun/dokumen/{code}/unduh`.

### Admin (`/admin`, middleware auth + permission)

`/admin`, `/admin/program`, `/admin/program/{id}/kabar`, `/admin/donasi`, `/admin/verifikasi`, `/admin/penyaluran`, `/admin/laporan`, `/admin/donatur`, `/admin/berita`, `/admin/banner`, `/admin/halaman`, `/admin/faq`, `/admin/testimoni`, `/admin/pengguna`, `/admin/pengaturan`, `/admin/audit-log`.

## 7. Keamanan

- Otorisasi lewat Policy dan permission di setiap aksi admin; donatur hanya bisa mengakses donasinya sendiri.
- Endpoint publik di-rate-limit (checkout, cek status, kontak, login).
- Cek status donasi mensyaratkan invoice + nomor WA agar invoice tidak bisa ditebak.
- Unggahan: validasi MIME dan ukuran, simpan di disk privat untuk bukti transfer, sajikan lewat signed URL.
- Kredensial gateway, WhatsApp, dan SMTP hanya di `.env`; tidak masuk repo atau tabel settings.
- Header keamanan (CSP, HSTS, X-Frame-Options), cookie `secure` + `httponly` + `samesite=lax`.
- Sanitasi HTML dari editor rich text sebelum disimpan atau ditampilkan.
- Backup database harian terenkripsi ke penyimpanan terpisah, uji restore berkala.
- Dependensi dicek rutin (`composer audit`, `npm audit`).

## 8. Notifikasi WhatsApp

Pilihan penyedia: WhatsApp Business Cloud API resmi (lebih aman, perlu template dan verifikasi bisnis) atau penyedia gateway pihak ketiga (lebih cepat dipasang, risiko pemblokiran nomor lebih tinggi). Dibuat sebagai `NotificationChannel` terpisah agar bisa diganti. Email jadi cadangan bila WA gagal.

## 9. Lingkungan dan Deployment

- Lingkungan: local, staging, production. Staging memakai gateway mode sandbox.
- CI (GitHub Actions): Pint, ESLint, TypeScript check, Pest, build Vite.
- Deploy: skrip atau Envoyer/Deployer; langkah: `composer install --no-dev`, `npm ci && npm run build`, `php artisan migrate --force`, cache config/route/view, restart queue dan SSR.
- Monitoring: log terpusat, Sentry, uptime check, alert saat antrian macet atau webhook gagal beruntun.
