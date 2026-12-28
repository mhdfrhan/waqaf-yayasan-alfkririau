---
name: penamaan-file-referensi
description: Aturan menamai ulang file referensi (PDF, hasil konversi, catatan) dengan format yang memuat nama penulis dan tahun, plus registri referensi dan penanda sitasi sementara di draf. Gunakan setiap kali ada file paper atau sumber yang diunggah, disimpan, atau dikutip.
---

# Penamaan File Referensi

## Tujuan

Membuat setiap file referensi bisa ditemukan dari namanya saja, sehingga saat menulis sitasi tidak perlu menebak "file mana yang tadi". Nama file menjadi kunci yang menghubungkan PDF, catatan, draf, dan daftar pustaka. AI tidak perlu mengingat apa pun karena semua informasi ada di nama file dan registri.

## Format Nama File

```
Penulis1-Penulis2-Penulis3_Tahun_judul-singkat.ekstensi
```

Tiga bagian dipisah garis bawah `_`. Di dalam satu bagian, kata dipisah tanda hubung `-`.

### Bagian 1: Penulis (nama belakang)

| Jumlah penulis | Aturan | Contoh |
|---|---|---|
| 1 | Nama belakang | `Santoso` |
| 2 | Keduanya, urut seperti di paper | `Santoso-Rahma` |
| 3 | Ketiganya | `Santoso-Rahma-Wijaya` |
| 4 atau lebih | Tiga pertama + `etal` | `Santoso-Rahma-Wijaya-etal` |
| Lembaga | Singkatan atau nama lembaga | `WHO`, `Kemenkes`, `BPS` |

Catatan:
- Urutan penulis **persis seperti di paper**. Penulis pertama menentukan urutan di daftar pustaka.
- Daftar penulis lengkap tetap disimpan di registri. Nama file dibatasi tiga penulis supaya tidak kepanjangan dan tidak terpotong sistem.
- Satu nama saja (umum di Indonesia) dipakai apa adanya.
- Nama dengan partikel digabung: `van der Berg` menjadi `vanderBerg`.
- Untuk nama yang urutannya tidak jelas (misalnya nama Asia), cek bagaimana paper atau DOI menulisnya. Bila ragu, tandai `CEK_` (lihat bawah).
- Hilangkan tanda aksen dan karakter khusus (`é` menjadi `e`).

### Bagian 2: Tahun
Tahun terbit versi yang dikutip, empat digit. Contoh `2021`.
- Penulis dan tahun yang sama: beri huruf, `2021a`, `2021b`, sesuai urutan di daftar pustaka.
- Belum terbit atau tanpa tahun: `tt`.
- Preprint yang kemudian terbit: pakai tahun versi terbit dan ganti namanya.

### Bagian 3: Judul singkat
- 3 sampai 6 kata inti dari judul, huruf kecil, dipisah `-`.
- Buang kata sambung dan kata umum (`dan`, `of`, `the`, `a study of`).
- Tanpa tanda baca dan karakter khusus.

### Ekstensi dan variasi file dari satu sumber

| File | Nama | Fungsi |
|---|---|---|
| PDF asli | `Santoso-Rahma_2021_deteksi-aritmia-cnn.pdf` | Arsip sumber |
| Hasil konversi teks | `Santoso-Rahma_2021_deteksi-aritmia-cnn.md` | Dibaca AI |
| Catatan ekstraksi | `Santoso-Rahma_2021_deteksi-aritmia-cnn.catatan.md` | Baris matriks, kutipan, halaman (skill 03) |

Nama dasar harus **identik** di semua variasi. Hanya ekstensinya yang berbeda.

## Contoh Lengkap

| Nama asli | Nama baru |
|---|---|
| `1-s2.0-S0010482521004522-main.pdf` | `Santoso-Rahma_2021_deteksi-aritmia-cnn.pdf` |
| `fulltext (3).pdf` | `Wijaya_2019_sistem-informasi-kasir-umkm.pdf` |
| `WHO_report_final_v2.pdf` | `WHO_2023_pedoman-skrining-kardiovaskular.pdf` |
| `jurnal ekonomi.pdf` | `Anwar-Lubis-Hasibuan-etal_2022a_literasi-keuangan-mahasiswa.pdf` |

(Semua contoh fiktif.)

## Status Belum Diverifikasi

Bila metadata (penulis atau tahun) belum pasti, jangan menebak. Beri awalan `CEK_`:

```
CEK_fulltext (3).pdf
CEK_Santoso_2021_deteksi-aritmia.pdf
```

Hapus awalan `CEK_` dan ganti nama final hanya setelah metadata dicocokkan dengan sumber resmi (skill 01). Dengan begitu, file yang namanya rapi dipastikan sudah dicek.

## Struktur Folder yang Disarankan

```
referensi/
├── pdf/          file asli, nama sudah dirapikan
├── teks/         hasil konversi .md
├── catatan/      catatan ekstraksi per paper
└── registri.md   tabel induk semua referensi
```

Satu folder per proyek penelitian. Jangan mencampur proyek.

## Registri Referensi

Satu file tabel yang menjadi sumber kebenaran. Setiap file baru langsung dicatat.

| Nama file | Penulis lengkap | Tahun | Judul lengkap | Jurnal atau penerbit | DOI atau URL | Status | Nama file asli | Dipakai di | Halaman penting |
|---|---|---|---|---|---|---|---|---|---|
| Santoso-Rahma_2021_deteksi-aritmia-cnn | Santoso, B., & Rahma, N. | 2021 | (judul penuh) | (nama jurnal) | (DOI) | Terverifikasi | 1-s2.0-S00...-main.pdf | Bab 2.3, 4.1 | 5, 8-9 |

Isi kolom:
- **Status** memakai istilah skill 01: Terverifikasi, Sebagian, Tidak ditemukan, Bermasalah.
- **Nama file asli** disimpan supaya bisa dilacak bila perlu.
- **Dipakai di** menunjukkan bagian tulisan yang mengutip sumber ini.
- Registri ini boleh sekaligus berfungsi sebagai log verifikasi di skill 01.

## Penanda Sitasi Sementara di Draf

Saat menulis draf, tulis sitasi memakai **nama dasar file**, bukan APA penuh:

```
Selisih stok sering muncul karena pencatatan manual terlambat [@Wijaya_2019_sistem-informasi-kasir-umkm].
```

Bentuk pendek juga boleh selama unik: `[@Wijaya_2019]`.

Manfaat:
- Setiap klaim langsung terhubung ke file dan registri.
- Perubahan gaya sitasi (APA ke IEEE) cukup dilakukan di akhir secara otomatis, dengan data dari registri.
- Sitasi yang tidak ada di registri langsung ketahuan.

Sebelum finalisasi, semua penanda diganti menjadi sitasi sesuai gaya institusi (skill 08), dan tidak boleh ada penanda `[@...]` yang tersisa.

## Alur Kerja AI

Saat pengguna mengunggah atau menyebut file referensi:

1. **Baca isi file**, ambil judul, penulis, tahun, jurnal, dan DOI dari halaman judul atau metadata. Jangan mengambil dari nama file lama.
2. **Cocokkan dengan sumber resmi** (skill 01). Bila belum bisa, pakai awalan `CEK_`.
3. **Usulkan nama baru** sesuai format, tampilkan dalam tabel: nama lama, nama baru. Tunggu persetujuan pengguna bila file di perangkat mereka, atau langsung ubah bila berada di ruang kerja yang memang diminta untuk dirapikan.
4. **Tambahkan baris ke registri** dengan semua kolom yang diketahui. Kolom yang belum jelas ditulis `[VERIFIKASI?]`.
5. **Saat menulis atau mengutip**, selalu rujuk nama file dan registri. Jangan mengandalkan ingatan percakapan.
6. **Di awal sesi baru**, minta atau baca registri terlebih dahulu sebelum bekerja dengan referensi.
7. **Bila ada nama yang bentrok** (penulis, tahun, dan judul mirip), tambahkan huruf pada tahun atau kata pembeda pada judul, lalu perbarui registri.

## Aturan

**Boleh**
- Menamai ulang file sesuai format ini dan mencatatnya di registri.
- Mengusulkan perbaikan nama bila ditemukan metadata yang salah.
- Menggabungkan beberapa registri menjadi satu setelah memeriksa duplikat.

**Tidak boleh**
- Menebak penulis atau tahun dari nama file lama atau dari ingatan.
- Mengganti nama file tanpa mencatat nama lama.
- Menghapus awalan `CEK_` sebelum verifikasi selesai.
- Membuat entri registri untuk sumber yang tidak pernah diberikan atau dibuka.
- Menyisipkan penanda sitasi ke draf untuk file yang tidak ada di registri.

## Kesalahan Umum

- Nama file tetap bawaan unduhan (`main.pdf`, `fulltext.pdf`).
- Tahun dan penulis diambil dari ingatan, bukan dari dokumen.
- PDF dan hasil konversinya memakai nama dasar berbeda.
- Registri tidak diperbarui sehingga nama file dan isi tabel tidak cocok.
- Dua file berbeda dengan nama dasar sama.
- Draf berisi sitasi APA lengkap sejak awal, sehingga sulit diubah dan sulit dilacak.

## Checklist

- [ ] Semua file referensi mengikuti format `Penulis_Tahun_judul-singkat`.
- [ ] Tidak ada file dengan awalan `CEK_` yang tersisa di versi akhir.
- [ ] Nama dasar sama di PDF, teks konversi, dan catatan.
- [ ] Setiap file ada di registri dengan status yang benar.
- [ ] Penanda `[@...]` di draf semuanya cocok dengan registri.
- [ ] Penanda sudah diganti sitasi final sesuai gaya institusi.
