# 03. Design System

Arah desain: **modern, bersih, hangat, dan terpercaya**. Desktop tetap dirancang serius (bukan sekadar versi lebar dari mobile), tapi seluruh halaman tetap rapi di tablet dan ponsel. Nuansa hijau-biru dari logo Al Fikri dipakai sebagai identitas, dengan banyak ruang putih agar terasa lega dan kredibel untuk urusan dana umat.

## 1. Prinsip

1. **Kepercayaan dulu**: angka, progress, laporan, dan legalitas selalu terlihat jelas.
2. **Satu aksi utama per layar**: tombol Donasi paling menonjol.
3. **Ringan dan jelas**: bahasa sehari-hari yang sopan, hindari istilah fiqih tanpa penjelasan singkat.
4. **Gerak yang bermakna**: animasi untuk memberi umpan balik dan memandu mata, bukan hiasan berlebihan.
5. **Aksesibel**: kontras cukup, fokus terlihat, gerak bisa dikurangi.

## 2. Identitas dari Logo

Logo: siluet rumah dengan tunas tumbuh di atas, lingkaran biru melengkung di sekelilingnya, teks "YAYASAN WAKAF ISLAM" berwarna hijau dan "AL FIKRI RIAU" berwarna biru tua. Makna visual: rumah (tempat pendidikan dan ibadah), tunas (pertumbuhan, kebaikan yang berkembang).

> Nilai warna di bawah adalah **perkiraan dari gambar logo** yang dikirim. Sebelum implementasi, ambil kode warna pasti dari file logo asli (vektor/PNG resolusi tinggi) dengan color picker, lalu perbarui token di bagian 3.

## 3. Token Warna

| Token         | Hex (perkiraan) | Pemakaian                                              |
| ------------- | --------------- | ------------------------------------------------------ |
| `green-50`    | `#F2F9EC`       | Latar section lembut                                   |
| `green-100`   | `#E1F1D2`       | Hover ringan, badge                                    |
| `green-300`   | `#A5D27F`       | Ilustrasi, progress track hijau                        |
| `green-500`   | `#6BB33A`       | Aksen, ikon aktif                                      |
| `green-600`   | `#4F9A2A`       | **Primary** (tombol donasi, link)                      |
| `green-700`   | `#3D7C20`       | Hover tombol primary                                   |
| `blue-50`     | `#EEF4FB`       | Latar section alternatif                               |
| `blue-500`    | `#2F6DB5`       | Aksen sekunder                                         |
| `blue-700`    | `#1D4E8F`       | **Secondary** (judul, navbar teks, footer)             |
| `blue-900`    | `#10325E`       | Teks heading gelap, footer gelap                       |
| `gold-500`    | `#D9A334`       | Aksen wakaf (sertifikat, badge "Wakaf", sorotan kecil) |
| `neutral-50`  | `#F8FAFC`       | Latar halaman                                          |
| `neutral-200` | `#E2E8F0`       | Border                                                 |
| `neutral-500` | `#64748B`       | Teks sekunder                                          |
| `neutral-800` | `#1E293B`       | Teks utama                                             |
| `success`     | `#16A34A`       | Status lunas                                           |
| `warning`     | `#D97706`       | Status pending                                         |
| `danger`      | `#DC2626`       | Gagal, hapus                                           |

Aturan pemakaian:

- Tombol utama (Donasi) selalu hijau `green-600`, teks putih (kontras sudah dicek >= 4.5:1; verifikasi ulang setelah warna final).
- Biru dipakai untuk struktur dan teks penting (heading, footer), hijau untuk aksi dan pertumbuhan, emas hanya sebagai aksen kecil.
- Gradasi hero: `blue-900` ke `blue-700` dengan sorotan hijau lembut, atau varian terang `green-50` ke putih. Hindari gradasi ungu atau warna di luar palet logo.
- Mode gelap: bukan prioritas v1. Token disusun sebagai CSS variable sehingga bisa ditambah nanti.

Contoh implementasi (Tailwind, CSS variable):

```css
@theme {
    --color-brand-50: #f2f9ec;
    --color-brand-100: #e1f1d2;
    --color-brand-500: #6bb33a;
    --color-brand-600: #4f9a2a;
    --color-brand-700: #3d7c20;
    --color-ink-700: #1d4e8f;
    --color-ink-900: #10325e;
    --color-gold-500: #d9a334;
    --radius-card: 16px;
    --radius-control: 12px;
}
```

## 4. Tipografi

| Peran                        | Font                                        | Catatan                                                  |
| ---------------------------- | ------------------------------------------- | -------------------------------------------------------- |
| Heading dan UI               | **Plus Jakarta Sans** (600, 700, 800)       | Modern, ramah, mendukung Latin lengkap                   |
| Isi / body                   | **Inter** atau Plus Jakarta Sans (400, 500) | Mudah dibaca di ukuran kecil                             |
| Teks Arab (ikrar, doa, ayat) | **Amiri** atau **Scheherazade New**         | Ukuran lebih besar (1.25x), `dir="rtl"`, `line-height` 2 |
| Angka besar (statistik)      | Plus Jakarta Sans 800, `tabular-nums`       | Agar angka rata saat animasi count-up                    |

Skala (desktop / mobile): H1 56/36, H2 40/28, H3 28/22, H4 20/18, body 16, small 14, caption 12. Line-height body 1.6, heading 1.2. Lebar baris teks maksimal 70 karakter.

Font dimuat lokal (self-host) dengan `font-display: swap` dan subset Latin agar cepat dan tidak bergantung CDN.

## 5. Grid, Spasi, Bentuk

- Container maksimal 1280px, padding samping 24px (desktop), 16px (mobile). Grid 12 kolom.
- Skala spasi kelipatan 4px (4, 8, 12, 16, 24, 32, 48, 64, 96).
- Jarak antar section: 96px desktop, 56px mobile.
- Radius: kartu 16px, tombol dan input 12px, badge penuh (pill).
- Bayangan lembut berlapis (jangan hitam pekat), contoh `0 8px 30px rgba(16,50,94,.08)`; hover menaikkan sedikit.
- Dekorasi: pola tipis geometri Islami (garis halus, opasitas 4-6%) di latar hero dan footer. Gunakan hemat.

## 6. Komponen

### Dasar (shadcn/ui yang disesuaikan)

Button (primary, secondary, outline, ghost, ukuran sm/md/lg), Input, Textarea, Select, Checkbox, Radio, Switch, Tabs, Accordion, Dialog, Sheet (drawer), Dropdown, Tooltip, Toast, Badge, Avatar, Skeleton, Pagination, Breadcrumb, Table.

### Khusus produk

| Komponen                                                                       | Isi dan perilaku                                                                                                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ProgramCard`                                                                  | Gambar rasio 16:10, badge kategori, judul 2 baris, progress bar, terkumpul / target, sisa hari, donatur. Hover: gambar zoom 1.04, kartu naik 4px |
| `ProgressBar`                                                                  | Terisi animasi saat masuk viewport, label persen, warna hijau, gaya "selesai" saat 100%                                                          |
| `AmountPicker`                                                                 | Chip nominal cepat (10rb, 25rb, 50rb, 100rb, 500rb), input bebas dengan format rupiah, paket program sebagai kartu pilihan                       |
| `DonationStepper`                                                              | 3 langkah, indikator progres, transisi geser antar langkah, ringkasan sticky                                                                     |
| `PaymentMethodList`                                                            | Grup (VA, QRIS, e-wallet, transfer), logo bank, radio kartu                                                                                      |
| `PaymentInstruction`                                                           | Nomor VA / QR besar, tombol salin, hitung mundur, tab "cara bayar", status auto-refresh                                                          |
| `DonorTicker`                                                                  | Daftar donatur terbaru bergulir pelan (dapat dijeda)                                                                                             |
| `StatCounter`                                                                  | Angka count-up saat terlihat                                                                                                                     |
| `Timeline`                                                                     | Kabar program dan penyaluran                                                                                                                     |
| `CertificatePreview`                                                           | Pratinjau sertifikat dengan tombol unduh                                                                                                         |
| `EmptyState`                                                                   | Ilustrasi sederhana + aksi                                                                                                                       |
| Admin: `DataTable`                                                             | Sort, filter, pencarian, pilih baris, ekspor, kolom bisa disembunyikan                                                                           |
| Admin: `StatCard`, `Chart`, `RichTextEditor`, `ImageUploader`, `ConfirmDialog` |                                                                                                                                                  |

## 7. Pola Animasi

Pustaka: **Motion (Framer Motion)** untuk komponen, CSS transition untuk hover sederhana. Semua animasi dibungkus pengecekan `prefers-reduced-motion` (jika aktif: tanpa gerak, hanya fade singkat).

### Durasi dan easing

| Jenis                            | Durasi      | Easing                                    |
| -------------------------------- | ----------- | ----------------------------------------- |
| Hover, fokus, tombol             | 150-200 ms  | `ease-out`                                |
| Muncul elemen (fade + naik 16px) | 400-500 ms  | `cubic-bezier(.22,1,.36,1)`               |
| Transisi halaman                 | 250-350 ms  | `ease-in-out`                             |
| Dialog / drawer                  | 250 ms      | spring ringan (stiffness 300, damping 30) |
| Progress bar / count-up          | 900-1200 ms | `ease-out`                                |

### Daftar animasi

1. **Transisi halaman Inertia**: fade + geser 8px, tanpa layar putih (pertahankan layout, ganti konten). Bar progres tipis di atas saat navigasi.
2. **Scroll reveal**: section muncul bertahap (stagger 60-80 ms antar kartu), sekali saja per elemen.
3. **Hero**: judul masuk per baris, elemen dekoratif melayang sangat pelan (maks 8px), tombol Donasi dengan denyut halus yang berhenti setelah 2 siklus.
4. **Kartu program**: hover angkat + bayangan membesar, gambar zoom lembut.
5. **Progress bar dan statistik**: terisi dan count-up saat masuk layar.
6. **Navbar**: transparan di atas hero, berubah putih dengan blur dan bayangan tipis saat scroll.
7. **Stepper donasi**: slide kiri/kanan antar langkah, tinggi kontainer beranimasi (`layout`), chip nominal dengan efek pilih (skala 0.97 lalu 1).
8. **Pembayaran berhasil**: centang beranimasi (path draw), konfeti hijau-emas singkat (maks 1.5 detik), lalu kartu sertifikat naik.
9. **Skeleton**: shimmer pada data yang dimuat, bentuknya mirip konten asli agar tidak melompat (hindari layout shift).
10. **Toast dan dialog**: masuk dari bawah/atas dengan spring ringan.
11. **Admin**: transisi tabel (baris baru fade-in), sidebar yang bisa diciutkan dengan animasi lebar, grafik menggambar saat pertama muncul.

Larangan: animasi yang menunda aksi pengguna, parallax berat, autoplay carousel cepat, animasi lebih dari 1.5 detik pada elemen penting, dan animasi yang menyebabkan layout shift.

## 8. Wireframe Halaman Kunci (desktop)

### Beranda

```
+--------------------------------------------------------------+
| [Logo]  Program  Cara Berwakaf  Transparansi  Berita  Tentang   [Donasi] [Masuk] |
+--------------------------------------------------------------+
| HERO (biru gelap/hijau lembut, pola islami tipis)             |
|  Wakaf Hari Ini, Manfaat Sepanjang Masa        [ ilustrasi /  |
|  Subjudul 2 baris                                foto sekolah |
|  [Mulai Berwakaf]  [Lihat Program]               + kartu      |
|                                                  program mini]|
|  Rp 1,2 M terkumpul | 3.450 wakif | 15 program                |
+--------------------------------------------------------------+
| Kategori:  (Wakaf Pembangunan) (Wakaf Uang) (Wakaf Quran) ... |
+--------------------------------------------------------------+
| Program Unggulan             [ kartu ] [ kartu ] [ kartu ]    |
|                              [Lihat semua program ->]         |
+--------------------------------------------------------------+
| Cara berwakaf:  1 Pilih program -> 2 Isi data -> 3 Bayar      |
+--------------------------------------------------------------+
| Transparansi: grafik bulanan + total tersalurkan + [Laporan]  |
+--------------------------------------------------------------+
| Donasi terbaru (ticker)   |  Testimoni wakif                  |
+--------------------------------------------------------------+
| Berita terbaru [3 kartu]                                      |
+--------------------------------------------------------------+
| FAQ singkat (accordion)                                       |
+--------------------------------------------------------------+
| CTA penutup: "Jadilah bagian dari amal jariyah"  [Donasi]     |
+--------------------------------------------------------------+
| Footer biru gelap: kontak, rekening resmi, tautan, sosmed     |
+--------------------------------------------------------------+
```

### Detail Program

```
+--------------------------------------+---------------------+
| Breadcrumb                           |                     |
| Galeri (gambar besar + thumbnail)    |  PANEL DONASI       |
| Judul + badge kategori + lokasi      |  (sticky)           |
|                                      |  Rp 450jt / 1 M     |
| Tab: Deskripsi | Kabar | Donatur |   |  [=======--] 45%    |
|      Doa | Penyaluran                |  210 donatur, 32 hr |
|                                      |  [Donasi Sekarang]  |
| Konten tab ...                       |  [Bagikan]          |
|                                      |  Paket: [..][..]    |
+--------------------------------------+---------------------+
| Program terkait                                              |
+--------------------------------------------------------------+
```

Di mobile, panel donasi berubah menjadi bar sticky di bawah (progres mini + tombol Donasi).

### Checkout Donasi

```
+--------------------------------------+---------------------+
|  (1 Nominal) - (2 Data) - (3 Bayar)  |  RINGKASAN          |
|                                      |  [gambar kecil]     |
|  Langkah aktif (konten)              |  Program: ...       |
|                                      |  Nominal: Rp ...    |
|  [Kembali]            [Lanjut]       |  Biaya: Rp ...      |
|                                      |  Total: Rp ...      |
+--------------------------------------+---------------------+
```

### Admin

```
+---------+----------------------------------------------------+
| Sidebar | Topbar: pencarian, notifikasi, profil               |
| (ciut)  +----------------------------------------------------+
| Dashboard| [Stat] [Stat] [Stat] [Stat]                        |
| Program | [Grafik donasi 30 hari]      [Antrian verifikasi]   |
| Donasi  | [Program teratas]            [Aktivitas terbaru]    |
| Penyaluran|                                                    |
| Laporan |                                                     |
| Konten  |                                                     |
| Pengguna|                                                     |
| Setelan |                                                     |
+---------+----------------------------------------------------+
```

Admin memakai latar `neutral-50`, kartu putih, aksen biru-hijau, kepadatan data lebih tinggi daripada situs publik.

## 9. Gaya Dokumen PDF

- **Kuitansi**: A5/A4, logo kiri atas, nomor dan tanggal, tabel rincian, QR verifikasi, tanda tangan digital.
- **Sertifikat wakaf**: A4 landscape, bingkai tipis hijau-emas, pola islami samar di sudut, nama wakif dengan tipografi besar, ayat atau doa singkat berhuruf Arab (Amiri), tanda tangan dan stempel nazhir, QR verifikasi.

## 10. Aksesibilitas dan Performa Desain

- Kontras teks >= 4.5:1 (WCAG AA), ukuran target sentuh >= 44px.
- Fokus keyboard terlihat jelas (ring hijau 2px dengan offset).
- Semua gambar punya `alt`, ikon dekoratif `aria-hidden`.
- Form: label terlihat, pesan error spesifik di dekat field, tidak hanya warna.
- Gambar WebP responsif (`srcset`), rasio ditetapkan agar tidak lompat.
- Animasi hanya `transform` dan `opacity` (GPU friendly).

## 11. Konten dan Nada Bahasa

- Sapaan hangat tapi tidak berlebihan: "Bismillah, mulai berwakaf".
- Tombol aksi jelas: "Donasi Sekarang", "Lanjut ke Pembayaran", "Unduh Sertifikat".
- Hindari janji berlebihan (contoh: jangan menulis "pasti diterima") dan hindari klaim legal yang belum dikonfirmasi yayasan.
- Selalu tampilkan nama lembaga dan nazhir pada halaman donasi untuk membangun kepercayaan.
