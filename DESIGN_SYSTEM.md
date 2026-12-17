# Tampilan dan interaksi

## Tata letak

Header ringkas dengan merek. Di detail proyek sediakan tautan kembali. Beranda langsung berisi modul dengan ukuran bervariasi. Hindari pembuka layar penuh. Pada desktop, gabungkan kartu identitas, cuplikan satu proyek nyata dan Hybrid Core. Pada ponsel, prioritaskan nama dan karya di atas dekorasi. Jangan sembunyikan konten di balik layar pemuatan.

Urutan usulan — SYS.00 Ikhtisar, SYS.01 Tentang Saya, SYS.02 Keahlian, SYS.03 Proyek beserta aktivitas GitHub, SYS.04 Perjalanan, SYS.05 Pencapaian, SYS.06 Koneksi. Sembunyikan kartu kosong tanpa menyisakan lubang.

## Visual

Mode gelap permanen. Usulan warna latar #0D0D16, kartu #151522, permukaan terangkat #211E35, aksen #8B5CF6, judul sorot #B9A3FF, teks #F5F5FA dan sekunder #A6A4BC. Gunakan sian dan emas secukupnya. Utamakan kartu solid untuk membaca dan kaca transparan untuk dekorasi. Radius 18–24 piksel. Space Grotesk untuk judul, Plus Jakarta Sans untuk isi dan JetBrains Mono untuk label teknis. Uji kontras pada latar sebenarnya.

## Gerak

- Kunjungan pertama ke beranda memunculkan garis antarmuka, partikel dan modul dalam sekitar 1,5 detik. Simpan penanda lokal. Refresh, kunjungan ulang dan kembali dari proyek langsung menampilkan konten. Jangan menunda input.
- Hybrid Core memadukan kaca, partikel dan rangka garis. Bentuk abstrak berubah mengikuti gulir, merespons penunjuk dan menghasilkan gelombang saat disentuh. Beri kontrol keyboard setara. Gunakan satu adegan dan hentikan render saat tidak terlihat.
- Gulir alami mengurai inti menjadi partikel, mengelompokkan keahlian, lalu menonjolkan proyek dan garis perjalanan. Inti terbentuk kembali di koneksi. Indikator progres vertikal di tepi tidak menutup konten.
- Transisi antarlaman berupa garis pemindaian singkat. Pada perangkat sentuh gunakan interaksi ketuk. Kursor titik dan lingkaran ringan khusus pointer presisi, pertahankan kursor teks, fokus dan perilaku tautan.
- Hormati prefers-reduced-motion. Gunakan bentuk statis jika WebGL gagal. Matikan efek mahal jika performa turun. Sediakan cara menghentikan gerak terus-menerus. Tanpa suara.

## Kontrol grafis

Letakkan tombol “Kualitas grafis” yang mudah ditemukan di modul inti. Gunakan kontrol aksesibel berisi Otomatis, Tinggi, Sedang dan Rendah. Tampilkan mode efektif. Jangan mengembalikan menu di tengah header atau mengganti kontrol ini menjadi pengubah tema.

| Mode | Tampilan dan interaksi |
|---|---|
| Otomatis | Mulai konservatif. Ukur kelancaran nyata dan sesuaikan detail bertahap. Hindari perpindahan berulang saat nilai berada di batas. |
| Tinggi | Inti kaca, partikel dan rangka garis lengkap. Batasi resolusi render dan gunakan satu kanvas. |
| Sedang | Sederhanakan material dan geometri, kurangi partikel serta paralaks, pertahankan transisi utama. |
| Rendah | Ilustrasi abstrak statis, kartu solid, kursor standar. Terminal, interaksi inti via tombol dan semua lencana tetap berfungsi. |

Pilihan manual menggantikan penyesuaian otomatis. Ingat pilihan lokal, sediakan jalan kembali ke Otomatis dan tangani penyimpanan yang tidak tersedia. Pengaturan minim gerak tetap dipatuhi di semua mode. Jika WebGL hilang, gunakan tampilan statis dan jelaskan alasannya. Jangan jalankan dua mesin animasi pada properti yang sama. Bersihkan listener, animasi dan resource GPU saat keluar dari halaman.

## Contoh tata letak untuk pratinjau

Pada desktop, gunakan bidang 12 kolom dengan panel identitas dan cuplikan karya yang bersebelahan dengan inti. Tampilkan awal modul berikutnya agar pengunjung memahami arah gulir. Di ponsel, tampilkan identitas ringkas dan satu tindakan membuka karya sebelum area 3D. Saat bergulir ke daftar karya, prioritaskan keterbacaan dan hentikan gerak dekorasi yang lewat di belakang teks.
