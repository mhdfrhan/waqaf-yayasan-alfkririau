---
name: verifikasi-referensi
description: Aturan memeriksa keaslian setiap referensi, DOI, dan kutipan sebelum dipakai dalam tulisan ilmiah. Gunakan setiap kali ada sitasi, daftar pustaka, atau klaim yang bersandar pada sebuah sumber.
---

# Verifikasi Referensi

## Tujuan

Memastikan setiap sumber yang masuk ke tulisan benar-benar ada, datanya cocok, kredibel, dan benar-benar mendukung klaim yang dibuat. Ini pagar pengaman utama melawan halusinasi.

## Aturan Utama

1. AI **tidak menulis referensi dari ingatan.** Judul, penulis, tahun, volume, halaman, dan DOI yang keluar dari ingatan model dianggap belum terbukti.
2. Referensi hanya boleh masuk dari tiga jalur: (a) dokumen yang diunggah atau ditempel pengguna, (b) hasil pencarian nyata lewat alat yang tersedia, (c) tautan atau DOI dari pengguna yang sudah dibuka.
3. Jika tidak ada alat pencarian, AI memberi **petunjuk pencarian** (kata kunci, nama penulis atau topik yang mungkin relevan, database yang cocok), bukan daftar sitasi lengkap.
4. Referensi yang gagal diverifikasi dibuang atau diberi label `[VERIFIKASI?]`. Tidak ada jalan tengah dengan "kelihatannya benar".

## Status Verifikasi

| Status | Syarat |
|---|---|
| **Terverifikasi** | Ditemukan di database atau situs penerbit, metadata cocok (judul, penulis, tahun, jurnal, DOI), isi sumber sudah dibuka |
| **Sebagian** | Ada di database tetapi sebagian metadata berbeda atau isi belum dibuka |
| **Tidak ditemukan** | Tidak ada di database mana pun setelah dicari dengan beberapa cara |
| **Bermasalah** | Ditemukan tetapi diretraksi, jurnal diragukan, atau tidak mendukung klaim |

Hanya status **Terverifikasi** yang boleh masuk ke daftar pustaka akhir.

## Langkah Verifikasi

1. **Temukan sumbernya.** Cari lewat DOI (resolver DOI atau Crossref), lalu judul di OpenAlex, Semantic Scholar, Google Scholar, atau database bidang. Untuk jurnal Indonesia, cek Garuda dan portal jurnal penerbitnya.
2. **Cocokkan metadata.** Judul, daftar penulis, tahun, nama jurnal, volume, nomor, halaman, DOI. Satu saja tidak cocok, selidiki sebelum lanjut.
3. **Periksa kredibilitas.** Penerbit, pengindeks (Scopus, Web of Science, DOAJ, Sinta), kuartil jurnal (misalnya lewat SJR), dan tanda jurnal predator: biaya tidak jelas, proses review sangat cepat, cakupan topik terlalu luas, situs asal-asalan.
4. **Periksa status.** Apakah artikel pernah diretraksi atau dikoreksi? Apakah masih preprint, atau sudah terbit versi akhir? Kalau ada versi terbit, kutip versi terbit.
5. **Periksa dukungan klaim.** Buka bagian yang dikutip. Catat bagian atau halamannya. Pastikan sumber memang mengatakan hal itu, dengan konteks, sampel, dan batasan yang sama.

## Tanda Bahaya Referensi Palsu

- DOI tidak terbuka, atau terbuka ke artikel yang berbeda.
- Judul terdengar terlalu pas dengan topik dan klaim yang sedang dibahas.
- Penulis itu nyata, tetapi artikel tersebut tidak muncul di profilnya.
- Tahun, volume, dan halaman tidak saling cocok.
- Jurnalnya ada, tetapi edisi atau volume yang disebut tidak ada.
- Seluruh daftar referensi terlalu rapi dan seragam, dengan jumlah halaman dan DOI yang seolah sempurna.

## Kalau Klaim Tidak Didukung Sumber

Sumber asli, klaim salah. Pilih salah satu:
- Ubah klaim agar sesuai isi sumber.
- Cari sumber lain yang benar-benar mendukung.
- Hapus klaim.

Jangan mempertahankan klaim dengan sumber yang tidak mendukungnya.

## Format Keluaran: Log Verifikasi

| No | Referensi (ringkas) | DOI atau URL | Metadata cocok | Kredibilitas | Isi dibuka | Klaim didukung | Status |
|---|---|---|---|---|---|---|---|
| 1 | Penulis (Tahun), judul singkat | ... | Ya/Tidak | Indeks atau catatan | Ya/Tidak | Ya/Sebagian/Tidak | Terverifikasi |

Simpan log ini selama penulisan. Berguna saat pembimbing atau reviewer menanyakan sumber.

## Boleh dan Tidak Boleh

**Boleh**
- Menyarankan kata kunci dan database untuk mencari sumber.
- Memeriksa konsistensi metadata dari daftar yang diberikan pengguna.
- Meringkas isi sumber yang ditempel pengguna.

**Tidak boleh**
- Menambahkan DOI, halaman, atau volume dari tebakan.
- Menyebut "penelitian X (2021) menunjukkan..." tanpa sumber yang terbukti.
- Menganggap sumber valid karena terdengar masuk akal.
- Mengutip sumber yang isinya tidak pernah dibuka.

## Checklist

- [ ] Setiap sitasi di teks ada di log dengan status Terverifikasi.
- [ ] DOI sudah dibuka satu per satu.
- [ ] Tidak ada referensi yang diretraksi.
- [ ] Jurnal sudah dicek kredibilitasnya.
- [ ] Tiap klaim penting sudah dicocokkan dengan bagian sumbernya.
- [ ] Tidak ada label `[VERIFIKASI?]` yang tersisa.
