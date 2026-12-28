---
name: pencarian-seleksi-literatur
description: Panduan mencari, menyaring, dan memilih literatur ilmiah secara sistematis dan terdokumentasi. Gunakan saat memulai tinjauan pustaka, mencari jurnal pendukung, atau memperbarui referensi.
---

# Pencarian dan Seleksi Literatur

## Tujuan

Menemukan sumber yang relevan dan berkualitas dengan cara yang bisa diulang dan dijelaskan, bukan sekadar menjelajah sampai kebetulan menemukan sesuatu.

## Langkah

### 1. Jelaskan dulu apa yang dicari
Tulis 1 sampai 3 pertanyaan yang ingin dijawab literatur. Contoh: "Metode apa saja yang pernah dipakai untuk X, dan seberapa baik hasilnya pada kondisi Y?" Pertanyaan yang jelas menghasilkan pencarian yang jelas.

### 2. Susun kata kunci
- Ambil konsep inti (biasanya 2 sampai 4).
- Untuk tiap konsep, catat sinonim, istilah lain, singkatan, dan padanan bahasa Indonesia dan Inggris.
- Jangan lupa variasi istilah antarbidang. Satu konsep sering punya nama berbeda di bidang berbeda.

### 3. Rangkai kueri
Gunakan operator pencarian:

| Operator | Fungsi | Contoh |
|---|---|---|
| `AND` | Semua konsep harus muncul | `"deep learning" AND ECG` |
| `OR` | Salah satu sinonim cukup | `(classification OR detection)` |
| `NOT` | Singkirkan topik tak relevan | `NOT review` |
| `" "` | Frasa persis | `"retrieval-augmented generation"` |
| `*` | Variasi akhiran kata | `classif*` |

Contoh string lengkap:
```
("lightweight CNN" OR "efficient convolutional") AND (ECG OR electrocardiogram) AND classification
```
Mulai luas, lalu persempit. Kalau hasilnya terlalu banyak, tambahkan konsep. Kalau terlalu sedikit, tambahkan sinonim.

### 4. Pilih database
- **Luas:** Google Scholar, OpenAlex, Semantic Scholar.
- **Terkurasi:** Scopus, Web of Science.
- **Per bidang:** IEEE Xplore dan ACM Digital Library (komputasi dan teknik), PubMed (kesehatan), ScienceDirect, SpringerLink, SSRN atau RePEc (ekonomi), ERIC (pendidikan).
- **Akses terbuka:** DOAJ, arXiv (ingat: preprint belum tentu sudah ditelaah sejawat).
- **Indonesia:** Garuda, portal jurnal perguruan tinggi, Sinta untuk memeriksa akreditasi.

Pakai lebih dari satu database. Tidak ada yang mencakup semuanya.

### 5. Tentukan kriteria inklusi dan eksklusi

| Aspek | Contoh kriteria |
|---|---|
| Rentang tahun | 5 sampai 10 tahun terakhir, kecuali karya fondasional atau klasik |
| Jenis dokumen | Artikel jurnal, prosiding, buku, laporan resmi |
| Bahasa | Indonesia dan Inggris |
| Relevansi | Membahas konsep inti dan konteks yang sebanding |
| Kualitas | Metode jelas, data dilaporkan, bukan opini |
| Akses | Teks lengkap bisa dibuka |

Tulis kriteria ini sebelum menyaring, supaya penyaringan tidak berubah-ubah mengikuti selera.

### 6. Saring bertahap
1. **Judul**: buang yang jelas tidak relevan.
2. **Abstrak**: pilih yang menjawab pertanyaan.
3. **Teks lengkap**: baca yang lolos, putuskan masuk atau tidak, catat alasannya.

Catat jumlah di tiap tahap. Untuk tinjauan pustaka sistematis, laporkan alurnya dengan diagram PRISMA.

### 7. Telusuri berantai (snowballing)
- **Mundur:** lihat daftar pustaka paper yang bagus.
- **Maju:** lihat siapa yang mengutip paper itu (fitur "cited by").
- Cari penulis dan kelompok riset yang konsisten di topik yang sama.

### 8. Pantau terbaru
Pasang pemberitahuan (alert) di Google Scholar atau database lain untuk kueri utama. Cek ulang sebelum finalisasi supaya tidak melewatkan paper baru.

## Menilai Kualitas Cepat

| Pertanyaan | Tanda baik | Tanda waspada |
|---|---|---|
| Jurnal atau penerbitnya jelas? | Terindeks, ada editorial board nyata | Tidak jelas, biaya aneh |
| Metodenya transparan? | Dijelaskan cukup rinci | Samar, tidak bisa diulang |
| Datanya dilaporkan? | Ada ukuran sampel, metrik, uji | Hanya klaim |
| Kesimpulannya sesuai data? | Hati-hati, ada keterbatasan | Berlebihan |
| Sering dikutip dan relevan? | Ya (dengan catatan paper baru belum sempat dikutip) | Tidak ada jejak sama sekali |

Jumlah sitasi membantu tetapi bukan ukuran tunggal.

## Komposisi Pustaka yang Sehat

- Mayoritas dari jurnal dan prosiding yang ditelaah sejawat.
- Sumber primer lebih banyak daripada sekunder.
- Cukup banyak yang baru, ditambah karya fondasional bila memang perlu.
- Ada variasi penulis dan kelompok riset, bukan satu kelompok saja.
- Ikuti ketentuan jumlah dan jenis pustaka dari kampus atau jurnal tujuan.

## Format Keluaran: Log Pencarian

| Tanggal | Database | String pencarian | Filter | Hasil | Lolos judul | Lolos abstrak | Masuk |
|---|---|---|---|---|---|---|---|
| ... | Scopus | `...` | 2019-2026 | ... | ... | ... | ... |

## Aturan untuk AI

- Boleh menyarankan kata kunci, string Boolean, database, dan kriteria seleksi.
- Boleh merangkum hasil yang pengguna tempel.
- **Tidak boleh** menyebut judul paper spesifik sebagai "ada" tanpa hasil pencarian nyata. Jika punya alat pencarian, semua hasil tetap diperiksa lewat skill 01.
- Katakan jujur kalau pencarian belum bisa dilakukan.

## Kesalahan Umum

- Hanya memakai Google Scholar dan berhenti di halaman pertama.
- Kata kunci tunggal dan terlalu umum.
- Tidak mencatat string dan hasil, sehingga tidak bisa diulang.
- Mengambil paper hanya dari abstrak.
- Semua referensi berasal dari satu tahun atau satu penulis.
- Mengumpulkan sangat banyak paper tetapi tidak membaca.

## Checklist

- [ ] Pertanyaan pencarian tertulis.
- [ ] Kata kunci mencakup sinonim dan dua bahasa.
- [ ] Minimal dua database dipakai.
- [ ] Kriteria inklusi dan eksklusi ditulis sebelum menyaring.
- [ ] Log pencarian tersimpan.
- [ ] Snowballing dilakukan.
- [ ] Semua sumber akhir lolos verifikasi (skill 01).
