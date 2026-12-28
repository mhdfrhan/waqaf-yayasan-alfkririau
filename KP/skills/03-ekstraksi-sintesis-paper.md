---
name: ekstraksi-sintesis-paper
description: Cara membaca paper secara efisien, mengekstrak informasi ke matriks literatur, lalu menyintesis banyak sumber menjadi argumen dan celah penelitian. Gunakan saat menyusun tinjauan pustaka, landasan teori, atau penelitian terdahulu.
---

# Ekstraksi dan Sintesis Paper

## Tujuan

Mengubah tumpukan paper menjadi pemahaman, lalu menjadi sintesis: gambaran utuh tentang apa yang sudah diketahui, apa yang bertentangan, dan apa yang belum dikerjakan.

Ringkasan menjawab "paper ini bilang apa". Sintesis menjawab "apa yang bisa disimpulkan dari semua paper ini bersama-sama".

## Bagian 1: Membaca Paper

Jangan membaca dari awal sampai akhir secara linear. Urutan yang lebih efisien:

1. **Judul dan abstrak**: apakah relevan?
2. **Kesimpulan**: klaim akhirnya apa?
3. **Gambar dan tabel**: hasil utama biasanya terlihat di sini.
4. **Metode**: bagaimana mereka sampai ke hasil itu?
5. **Hasil dan pembahasan**: apakah sesuai klaim?
6. **Keterbatasan**: sering jadi sumber celah penelitian.
7. **Pendahuluan dan tinjauan pustaka**: untuk konteks dan referensi lanjutan.

Saat membaca, tanyakan: Masalahnya apa? Apa kontribusinya? Datanya dari mana dan seberapa banyak? Pembandingnya apa? Apa yang tidak mereka uji?

## Bagian 2: Matriks Ekstraksi

Isi satu baris per paper, **hanya dari isi paper**.

| Kolom | Isi |
|---|---|
| Referensi | Penulis, tahun (dan ID di log verifikasi) |
| Masalah | Apa yang diatasi |
| Konteks | Bidang, objek, lokasi, populasi |
| Metode | Pendekatan, algoritma, desain |
| Data | Sumber, ukuran, karakteristik |
| Hasil utama | Angka atau temuan kunci |
| Pembanding | Dibandingkan dengan apa |
| Keterbatasan | Menurut penulis, dan yang kamu amati |
| Relevansi | Kaitannya dengan penelitianmu |
| Halaman atau bagian | Untuk kutipan nanti |

Aturan ekstraksi:
- Isi yang tidak disebutkan paper ditulis `tidak disebutkan`, bukan ditebak.
- Pisahkan **klaim penulis** dari **data yang mereka laporkan**.
- Salin angka persis dan satuannya. Catat kondisi pengujiannya.
- Catat halaman atau bagian supaya mudah dilacak ulang.

## Bagian 3: Sintesis

### Pola sintesis
| Pola | Cara menyusun | Cocok untuk |
|---|---|---|
| **Tematik** | Kelompokkan paper per tema atau pertanyaan | Hampir semua tinjauan pustaka |
| **Metodologis** | Kelompokkan per pendekatan | Membandingkan metode |
| **Kronologis** | Urut perkembangan | Topik yang berevolusi jelas |
| **Pro-kontra** | Susun temuan yang sepakat dan bertentangan | Topik yang diperdebatkan |

### Anatomi paragraf sintesis
1. **Kalimat topik**: gagasan yang menyatukan beberapa paper.
2. **Bukti**: temuan dari beberapa sumber, dengan sitasi.
3. **Perbandingan**: di mana mereka sejalan, di mana berbeda, dan kemungkinan sebabnya.
4. **Implikasi**: apa artinya bagi penelitianmu.

### Ringkasan berurutan vs sintesis

> **Ringkasan berurutan (hindari):**
> Andi (2021) meneliti model A dan mendapat akurasi 88%. Budi (2022) memakai model B dan mendapat akurasi 90%. Citra (2023) mencoba model C dengan akurasi 87%.

> **Sintesis:**
> Penelitian terdahulu pada data sejenis melaporkan akurasi antara 87% dan 90% (Andi, 2021; Budi, 2022; Citra, 2023). Selisihnya kecil, dan ketiganya diuji pada data dari satu sumber, sehingga belum jelas apakah perbedaan itu karena modelnya atau karena datanya. Penelitian ini menguji kedua faktor tersebut secara terpisah.

(Contoh di atas fiktif, hanya untuk memperlihatkan bentuk kalimat.)

### Kata kerja penghubung yang berguna
sejalan dengan, berbeda dengan, memperkuat, membantah, melengkapi, dengan catatan bahwa, berbeda pada, bergantung pada.

## Bagian 4: Menemukan Celah dari Matriks

Lihat kolom-kolomnya secara vertikal. Celah biasanya muncul sebagai:

- **Pola yang belum diuji**: semua paper memakai satu jenis data atau konteks.
- **Hasil yang bertentangan**: dua kelompok paper menyimpulkan hal berbeda.
- **Keterbatasan yang berulang**: banyak penulis menyebut batasan yang sama.
- **Metode yang belum dibandingkan**: dua pendekatan belum pernah diadu langsung.
- **Konteks yang belum dijangkau**: wilayah, populasi, atau skala yang belum diteliti.
- **Rekomendasi penelitian lanjutan**: bagian "future work" paper yang belum digarap.

Nyatakan celah dengan hati-hati: "Dari X paper yang ditinjau, belum ditemukan..." bukan "Belum ada satu pun penelitian...". Klaim mutlak hampir selalu sulit dibuktikan.

## Bagian 5: Tabel Penelitian Terdahulu

Format yang umum dipakai:

| No | Penulis (Tahun) | Masalah | Metode | Hasil | Keterbatasan | Perbedaan dengan penelitian ini |
|---|---|---|---|---|---|---|

Kolom terakhir paling penting. Tabel tanpa kolom itu hanya daftar.

## Aturan untuk AI

- Merangkum hanya dari teks yang diberikan pengguna.
- Bila bagian paper tidak tersedia di teks, tulis `tidak disebutkan`.
- Jangan menyimpulkan temuan yang tidak ada di teks.
- Jangan menggabungkan hasil dari paper berbeda seolah satu temuan.
- Setiap klaim sintesis harus bisa ditelusuri ke baris di matriks.

## Kesalahan Umum

- Menulis tinjauan pustaka sebagai daftar ringkasan.
- Menyalin abstrak sebagai ringkasan.
- Mencampur data dari kondisi yang tidak sebanding.
- Menyatakan celah tanpa dasar pencarian.
- Tidak menjelaskan hubungan antarpenelitian dengan penelitianmu.

## Checklist

- [ ] Setiap paper punya baris di matriks.
- [ ] Angka dan kondisi pengujian disalin akurat.
- [ ] Sintesis dikelompokkan per tema atau pertanyaan, bukan per paper.
- [ ] Ada perbandingan dan penjelasan perbedaan, bukan hanya daftar.
- [ ] Celah dinyatakan dengan dasar yang jelas.
- [ ] Penelitianmu diposisikan terhadap literatur.
