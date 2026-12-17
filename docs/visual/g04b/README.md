# G04B · Eksplorasi Ulang Desain Visual (Konsep A vs Konsep B)

Basis `origin/develop`: `cc3a03a069ab7eb0dd6e6e3cff4e9b6e722f8a4b`  
Branch: `gemini/g04b-konsep`  
Pembanding: G04 (`PR #27`, `d97eba6b0dd21af0239efc80961e90b03187c6e6`)

## Berkas Prototipe (`docs/visual/g04b/`)

- [`index.html`](index.html) — Halaman indeks untuk memilih Konsep A atau Konsep B.
- [`konsep-a.html`](konsep-a.html) & [`timai-a.html`](timai-a.html) — **Konsep A: Editorial Interactive Portfolio**.
- [`konsep-b.html`](konsep-b.html) & [`timai-b.html`](timai-b.html) — **Konsep B · Daftar Karya**.

## Perbandingan terhadap G04 (PR #27)

| Aspek | G04 (PR #27) | Konsep A (Editorial) | Konsep B (Daftar Karya) |
|---|---|---|---|
| **Struktur** | Kartu seragam `rounded-[22px]` | Garis tipis `1px`, ruang kosong asimetris | Panel vertikal berbingkai tajam (`2px–4px`) |
| **Pembuka** | Kartu identitas + kartu sorotan | Pertanyaan nyata TimAI + tipografi ekspresif | Daftar isi 4 karya + cuplikan pilihan |
| **Katalog** | Grid 2 kolom kartu seragam | Daftar editorial bernomor `01–04` | Panel bergantian (lebar penuh & split) |
| **Nuansa** | Mirip dasbor SaaS | Publikasi/majalah teknologi | Alur baca vertikal dengan panel yang bervariasi |

## Arahan untuk implementasi

Referensi gaya hanya memandu komposisi, proporsi panel, dan ritme gulir. Jangan menampilkan nama referensi sebagai bagian dari merek, profil Fajar, teks halaman, label aksesibilitas, judul tab, atau metadata.

## Rekomendasi

- **Konsep B (Daftar Karya)** memudahkan pengunjung memilih satu dari empat proyek sejak awal halaman.
- **Konsep A (Editorial)** unggul jika Fajar menginginkan kesan paling bersih, dewasa, dan fokus pada tipografi tanpa banyak elemen dekoratif.
