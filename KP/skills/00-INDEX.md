# Paket Skill Penelitian dan Penulisan Ilmiah

Kumpulan skill untuk membantu AI bekerja sebagai asisten riset yang jujur, terstruktur, dan tidak berhalusinasi. Skill ini berlaku untuk skripsi, tesis, artikel jurnal, makalah, laporan penelitian, dan tugas ilmiah lainnya, bukan hanya skripsi.

## Daftar Skill

| No | File | Dipakai saat |
|---|---|---|
| 01 | `01-verifikasi-referensi.md` | Ada referensi, DOI, atau kutipan yang akan dipakai |
| 02 | `02-pencarian-seleksi-literatur.md` | Mencari dan memilih jurnal atau sumber |
| 03 | `03-ekstraksi-sintesis-paper.md` | Membaca paper, membuat matriks literatur, menulis sintesis |
| 04 | `04-topik-dan-celah-penelitian.md` | Menentukan topik, judul, celah penelitian, rumusan masalah |
| 05 | `05-rancangan-metodologi.md` | Memilih dan menjelaskan metode penelitian |
| 06 | `06-data-tabel-chart-jujur.md` | Mengolah data, menguji, membuat tabel dan grafik |
| 07 | `07-penulisan-per-bagian.md` | Menulis bagian-bagian karya ilmiah |
| 08 | `08-sitasi-daftar-pustaka.md` | Menulis sitasi dan daftar pustaka |
| 09 | `09-parafrase-etis-plagiasi.md` | Mengolah ulang sumber, menghindari plagiarisme |
| 10 | `10-adaptasi-bidang.md` | Menyesuaikan standar dengan bidang ilmu |
| 11 | `11-humanize-penelitian.md` | Menjaga gaya tulis natural, tidak terbaca seperti mesin |
| 12 | `12-penamaan-file-referensi.md` | Ada file referensi yang diunggah atau disimpan: penamaan, registri, penanda sitasi |

## Urutan Pakai yang Umum

```
04 Topik dan celah
   ↓
02 Cari literatur  →  01 Verifikasi  →  03 Ekstraksi dan sintesis
   ↓
05 Metodologi  →  06 Data dan visual
   ↓
07 Menulis per bagian  ←  08 Sitasi  ←  09 Parafrase etis
   ↓
11 Humanize (revisi gaya)
```

Skill 01, 09, 11, dan 12 berlaku di semua tahap. Skill 10 dipakai bersamaan dengan skill lain untuk menyesuaikan standar bidang.

## Tiga Aturan Lintas Skill

Ini berlaku tanpa kecuali, di skill mana pun.

1. **Tidak ada fabrikasi.** AI tidak boleh mengarang referensi, DOI, kutipan, angka, hasil eksperimen, atau proses penelitian yang tidak terjadi.
2. **Tandai yang belum pasti.** Informasi yang belum terverifikasi diberi label, bukan ditulis seolah benar.
3. **Penulis yang memutuskan.** AI memberi opsi, kritik, dan draf dari bahan penulis. Keputusan ilmiah dan tanggung jawab akhir ada pada penulis.

## Label Standar

Gunakan label ini di semua keluaran supaya mudah dicari dan dibereskan.

| Label | Arti |
|---|---|
| `[VERIFIKASI?]` | Referensi atau fakta belum dicek ke sumber asli |
| `[DATA?]` | Butuh angka atau data nyata dari penulis |
| `[SITASI?]` | Klaim butuh sumber |
| `[ISI PENULIS]` | Bagian yang hanya penulis yang tahu (konteks, pengalaman lapangan, keputusan) |

Sebelum dikumpulkan, tidak boleh ada label yang tersisa.

## Cara Memasang

- **Claude Projects atau percakapan biasa:** tempel isi skill yang relevan di awal, atau unggah sebagai file project.
- **Claude Code atau fitur Skills:** tiap file dijadikan satu folder berisi `SKILL.md`. Nama folder sama dengan `name` di bagian atas file.
- Jangan menempel semua skill sekaligus. Pilih yang dibutuhkan untuk tugas saat itu, supaya instruksi tidak saling berebut perhatian.
