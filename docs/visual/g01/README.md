# G01 · Konsep Visual & Mockup Mandiri — FajarDL System 2.0

Basis `origin/develop`: `53f7c0c3be05a1e38e85af5b2c6472b9e042a36b`  
Branch: `gemini/g01-konsep`  
Ruang lingkup: `docs/visual/g01/`

## Berkas dalam Paket G01

1. [`index.html`](index.html) — Mockup mandiri **Beranda (`SYS.00`–`SYS.06`)** dengan tata letak responsif `1440px` (desktop) dan `390px` (seluler), serta mode `prefers-reduced-motion`.
2. [`timai-api.html`](timai-api.html) — Mockup mandiri **Detail Studi Kasus `TimAI API`** (`/projects/timai-api/`) lengkap dengan tautan kembali ke daftar karya dan tautan sumber GitHub.

## Keputusan Komposisi & Pengalaman Pengguna

- **Tanpa hero konvensional**: Beranda langsung membuka sistem modular (`SYS.00 Ikhtisar`) dalam grid 12 kolom di desktop:
  - **Kolom kiri (7 kolom)**: Panel identitas `Fajar Daya Lutfiana` (`Generalis teknologi • AI dan keamanan siber`), pengantar singkat berbahasa Indonesia semi-formal, dan **cuplikan karya nyata pertama (`TimAI API`)** dengan CTA langsung ke studi kasus.
  - **Kolom kanan (5 kolom)**: **Hybrid Core** (visualisasi inti abstrak kaca, rangka garis, dan partikel SVG/CSS) lengkap dengan kontrol **Kualitas grafis** (`Otomatis`, `Tinggi`, `Sedang`, `Rendah`) dan indikator mode efektif.
  - **Petunjuk gulir**: Bagian atas modul `SYS.01 Tentang Saya` sengaja terlihat di tepi bawah viewport `1440px` bersama indikator progres vertikal di sisi kanan agar pengunjung langsung tahu ada konten lanjutan.
- **Prioritas seluler (`390px`)**: Nama, identitas, dan satu tindakan utama membuka `TimAI API` ditempatkan di atas area inti abstrak agar pengunjung langsung melihat karya tanpa tertutup dekorasi.
- **Header ringkas**: Hanya memuat label merek `FajarDL` (`SYS.LIVE`) dan tombol akses terminal `>_` (`Alt+Shift+T`). Tidak ada menu tautan bagian, pengubah tema, foto, atau avatar.
- **Mode minim gerak (`prefers-reduced-motion`)**: Mockup menghormati `@media (prefers-reduced-motion: reduce)` dan menyediakan sakelar pratinjau lokal *"Minim Gerak"* di bilah pratinjau (khusus mockup G01) untuk menguji tampilan statis secara langsung.

## Token Visual

| Token | Nilai | Penggunaan |
|---|---|---|
| `--bg-base` | `#0D0D16` | Latar belakang utama permanen |
| `--bg-card` | `#151522` | Kartu konten solid untuk keterbacaan |
| `--bg-elevated` | `#211E35` | Permukaan terangkat & hover |
| `--accent` | `#8B5CF6` | Aksen utama, fokus keyboard, inti |
| `--accent-soft` | `#B9A3FF` | Judul sorot & label aktif |
| `--text-primary` | `#F5F5FA` | Teks utama |
| `--text-secondary` | `#A6A4BC` | Teks sekunder & deskripsi |
| `--cyan` | `#22D3EE` | Aksen teknis secukupnya |
| `--gold` | `#FBBF24` | Penanda sorotan / lencana |
| Radius | `18px–24px` | Kartu & panel sistem |
| Tipografi | `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` | Judul, isi, label teknis |
