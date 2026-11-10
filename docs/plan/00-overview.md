# 00. Overview Proyek: Platform Wakaf & Infaq Al Fikri Riau

## 1. Ringkasan

Platform penggalangan dana wakaf dan infaq online untuk **Yayasan Wakaf Islam Al Fikri Riau**. Platform ini mengisi pilar ke-3 yayasan, yaitu **NWU (Nazhir Wakaf Umat) Al Fikri**, yang di website utama (alfikririau.sch.id) saat ini masih berstatus "Maintenance".

Referensi: apps.satuwakaf.id (aplikasi wakaf berbasis katalog program, bayar online, tercatat real time). Catatan: halaman satuwakaf adalah aplikasi JavaScript sehingga isinya tidak bisa dibaca penuh lewat fetch. Daftar fitur di dokumen ini disusun dari praktik umum platform wakaf/donasi di Indonesia, bukan salinan fitur satuwakaf satu per satu. Sebaiknya tim ikut mencoba aplikasinya langsung dan menandai fitur tambahan yang diinginkan.

## 2. Tujuan

1. Donatur (wakif) bisa berwakaf atau berinfaq dalam kurang dari 2 menit, tanpa wajib login.
2. Yayasan punya sistem pencatatan dana yang rapi: masuk, tersalurkan, sisa.
3. Kepercayaan donatur naik lewat transparansi: progress real time, kabar program, laporan penyaluran, sertifikat.
4. Admin yayasan bisa mengelola program, donasi, dan laporan tanpa bantuan developer.

## 3. Ruang Lingkup

### Masuk scope v1 (MVP)

- Katalog program wakaf dan infaq, detail program, progress dana.
- Checkout donasi tanpa login (guest) dan dengan akun.
- Pembayaran online (VA, QRIS, e-wallet) lewat payment gateway + transfer manual dengan konfirmasi.
- Notifikasi WhatsApp dan email, kuitansi dan sertifikat wakaf PDF.
- Akun donatur: riwayat, sertifikat, profil.
- Admin panel: program, donasi, verifikasi manual, penyaluran dana, laporan, konten, pengguna dan peran.
- Halaman transparansi dan laporan publik.
- Berita, halaman statis, FAQ, kontak.

### Phase 2 (setelah MVP stabil)

- Donasi berulang (infaq rutin bulanan).
- Fundraiser / link referral (donatur menggalang untuk program).
- Kalkulator wakaf, wakaf hadiah (atas nama orang lain).
- Integrasi dengan sistem SPMB / unit sekolah (wakaf per unit).

### Di luar scope (belum direncanakan)

- Zakat (butuh status amil resmi dan perhitungan fiqih tersendiri).
- Marketplace antar-nazhir, investasi wakaf produktif, crowdfunding lahan dengan sertifikasi blockchain.
- Aplikasi mobile native (website responsif sudah cukup untuk v1).

## 4. Aktor dan Peran

| Aktor              | Akses                   | Keterangan                                             |
| ------------------ | ----------------------- | ------------------------------------------------------ |
| Pengunjung (guest) | Publik                  | Lihat program, berdonasi tanpa akun, cek status donasi |
| Donatur / Wakif    | Login                   | Riwayat, sertifikat, donasi berulang, profil           |
| Admin Konten       | Admin panel             | Berita, banner, halaman, FAQ, kabar program            |
| Admin Keuangan     | Admin panel             | Verifikasi donasi manual, penyaluran, laporan keuangan |
| Auditor            | Admin panel (read only) | Melihat semua data dan laporan, tanpa ubah             |
| Super Admin        | Penuh                   | Pengguna, peran, pengaturan sistem, audit log          |

## 5. Istilah

| Istilah           | Arti                                                                |
| ----------------- | ------------------------------------------------------------------- |
| Wakif             | Pemberi wakaf (donatur)                                             |
| Nazhir            | Pengelola wakaf (Yayasan / NWU Al Fikri)                            |
| Mauquf 'alaih     | Penerima manfaat wakaf                                              |
| Wakaf uang        | Wakaf berbentuk uang, pokoknya dikelola dan manfaatnya disalurkan   |
| Wakaf pembangunan | Dana digunakan langsung untuk membangun fasilitas (masjid, sekolah) |
| Infaq / Sedekah   | Donasi umum, boleh langsung disalurkan                              |
| Penyaluran        | Pencairan dana ke program atau penerima manfaat                     |

## 6. Hal Legal dan Syariah yang Perlu Dikonfirmasi Yayasan

Ini bukan nasihat hukum. Mohon dipastikan dengan pengurus yayasan dan pihak berwenang sebelum go live:

1. **Status nazhir**: apakah NWU Al Fikri sudah terdaftar sebagai nazhir di Badan Wakaf Indonesia (BWI)? Ini menentukan boleh tidaknya menghimpun wakaf uang secara resmi.
2. **Rekening wakaf uang**: pada praktik wakaf uang di Indonesia, dana biasanya masuk lewat bank yang ditunjuk (LKS-PWU). Tanyakan apakah rekening yang akan dipakai sudah sesuai.
3. **Bentuk sertifikat**: sertifikat yang diterbitkan platform sebaiknya diberi judul "Bukti Setoran / Sertifikat Apresiasi Wakaf" kecuali yayasan memastikan boleh menerbitkan dokumen ikrar resmi.
4. **Pemisahan dana**: dana wakaf, infaq umum, dan dana operasional harus tercatat terpisah (sistem sudah menyiapkan kategori dana, lihat dokumen 02).
5. **Biaya operasional / ujrah nazhir**: persentase yang diambil (jika ada) harus dinyatakan terbuka di halaman program.
6. **Kebijakan privasi**: data donatur (nama, WhatsApp, email) perlu kebijakan privasi sesuai UU PDP.

## 7. Daftar Dokumen

| File                       | Isi                                                          |
| -------------------------- | ------------------------------------------------------------ |
| `docs/00-overview.md`      | Ringkasan, scope, aktor, hal legal                           |
| `docs/01-features.md`      | Spesifikasi fitur detail per modul                           |
| `docs/02-architecture.md`  | Stack, arsitektur, database, rute, pembayaran, keamanan      |
| `docs/03-design-system.md` | Desain visual, warna dari logo, komponen, animasi, wireframe |
| `tasks/plan.md`            | Rencana implementasi, keputusan, risiko, pertanyaan terbuka  |
| `tasks/todo.md`            | Daftar task detail dengan acceptance criteria dan checkpoint |
