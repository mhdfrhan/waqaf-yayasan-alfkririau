# Panduan Pengujian Midtrans Snap & Webhook Callback (Sandbox)

Panduan ini menjelaskan cara menguji alur pembayaran QRIS / Virtual Account Midtrans dan pengujian webhook callback secara langsung (_live_) menggunakan tunneling ngrok pada lingkungan lokal.

---

## 1. Menjalankan Tunneling ngrok

Karena aplikasi berjalan pada web server lokal Herd (`waqaf-yayasan-alfikririau.test`), Anda perlu membuat tunnel publik menggunakan ngrok agar server Midtrans dapat mengirimkan request HTTP POST notifikasi callback ke mesin lokal Anda.

Buka terminal baru dan jalankan salah satu perintah berikut:

### Jika menggunakan domain Herd:

```bash
ngrok http --host-header=waqaf-yayasan-alfikririau.test 80
```

### Jika menggunakan `php artisan serve` pada port 8000:

```bash
ngrok http 8000
```

Salin URL HTTPS publik yang dihasilkan oleh ngrok, contoh:
`https://a1b2-c3d4.ngrok-free.app`

---

## 2. Mendaftarkan Notification URL di Dashboard Midtrans

1. Buka [Dashboard Midtrans Sandbox](https://dashboard.sandbox.midtrans.com/) dan login ke akun Anda.
2. Pastikan mode di pojok kiri atas berada pada **SANDBOX**.
3. Buka menu **Settings** > **Configuration**.
4. Pada kolom **Payment Notification URL**, masukkan endpoint webhook backend:
    ```
    https://<subdomain-ngrok>.ngrok-free.app/api/webhooks/midtrans
    ```
5. Pada kolom **Finish Redirect URL** (opsional), masukkan:
    ```
    https://<subdomain-ngrok>.ngrok-free.app/donasi
    ```
6. Klik tombol **Save Changes** di bagian bawah halaman.

---

## 3. Langkah Pengujian Donasi & Simulasi Bayar QRIS

1. Buka halaman detail program di browser Anda, misalnya:
   `http://waqaf-yayasan-alfikririau.test/program/pembangunan-masjid-green-school`
2. Klik tombol **Wakaf Sekarang**.
3. Isi nominal donasi (misal: Rp 50.000), nama donatur, nomor WhatsApp, centang persetujuan ikrar wakaf, lalu klik **Lanjut Bayar**.
4. Sistem backend otomatis menerbitkan `snap_token` resmi dari server Sandbox Midtrans.
5. Jendela popup Midtrans Snap akan muncul dengan opsi **QRIS** di urutan teratas (GoPay, ShopeePay, QRIS BCA/Mandiri/BSI).
6. Salin kode QRIS string atau tangkap layar kode QR yang muncul.
7. Buka [Simulator QRIS Midtrans](https://simulator.sandbox.midtrans.com/qris/index).
8. Masukkan kode QRIS atau unggah gambar QR, lalu klik **Pay**.
9. Status pembayaran akan berubah menjadi **Settlement / Success**.

---

## 4. Verifikasi Otomatis di Backend & Database

Saat pembayaran di simulator selesai:

1. Midtrans mengirimkan HTTP POST notifikasi ke `https://<subdomain-ngrok>.ngrok-free.app/api/webhooks/midtrans`.
2. `MidtransWebhookController` memvalidasi tanda tangan kriptografis SHA512:
   $$\text{hash} = \text{hash('sha512', } \text{order\_id} + \text{status\_code} + \text{gross\_amount} + \text{server\_key}\text{)}$$
3. `WaqafLedgerService` memproses mutasi atomik:
    - Status donasi otomatis berubah menjadi **Lunas Terverifikasi (`paid`)**.
    - Menerbitkan **Nomor Sertifikat Wakaf resmi** (`SAW/BW-AF/2026/XXXXXX`).
    - Saldo program (`collected_amount`) dan jumlah donatur (`donor_count`) otomatis bertambah.
    - Tercatat di tabel `audit_logs` yayasan.
4. Refresh halaman status `/donasi/{code}` di browser:
    - Kuitansi Berubah status menjadi **Lunas Terverifikasi**.
    - Tombol cetak / unduh Sertifikat Wakaf format PNG HD dan Kuitansi 1 Halaman PDF aktif.
