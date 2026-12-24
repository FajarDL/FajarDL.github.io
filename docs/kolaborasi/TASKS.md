# Peta pekerjaan · FajarDL System

## B1 × B2 · Urutan aktif

| ID | Prasyarat | Branch usulan | Penulis dan hasil |
|---|---|---|---|
| [C08 #49](https://github.com/FajarDL/FajarDL.github.io/issues/49) | Acuan Fajar | chatgpt/c08-b1-b2 | ChatGPT · Dokumentasi dan acuan |
| [G10 #50](https://github.com/FajarDL/FajarDL.github.io/issues/50) | C08 | gemini/g10-b1-b2 | Gemini · Komponen tampilan terisolasi dan tes visual |
| [C09 #51](https://github.com/FajarDL/FajarDL.github.io/issues/51) | G10 | chatgpt/c09-b1-b2 | ChatGPT · Integrasi, rute dan tes perilaku |
| [I03 #52](https://github.com/FajarDL/FajarDL.github.io/issues/52) | C09 | chatgpt/i03-b1-b2 | ChatGPT · Bukti integrasi dengan review visual Gemini |

Lihat [acuan dan arahan G10](c08/README.md). Status aktual mengikuti issue masing-masing. Basis setiap tugas adalah develop terbaru setelah prasyarat masuk. I03 mendahului keputusan rilis R01.

## Riwayat rencana 2.0

C berarti ChatGPT dan G berarti Gemini. Satu baris adalah satu tugas. ID I dan R dikoordinasikan ChatGPT dengan tinjauan Gemini. Kolom prasyarat berisi ID yang harus sudah terintegrasi. Setiap pasangan di putaran yang sama bisa berjalan paralel. Ini rencana, belum ada tugas yang dikerjakan atau Issue yang dibuat.

| ID | Prasyarat | Branch | Hasil untuk dinilai |
|---|---|---|---|
| P00 | — | chatgpt/p00-koordinasi | Persiapan dokumentasi oleh ChatGPT. Siapkan develop dari main, tambahkan paket melalui PR khusus ke develop dan pastikan tujuh dokumen asli tetap utuh. Catat SHA develop setelah integrasi. Belum ada kode aplikasi. |
| C01 | P00 | chatgpt/c01-fondasi | Astro, TypeScript, Tailwind, React, dependensi sesuai kebutuhan awal, versi runtime, lockfile, perintah uji, CI PR dan data contoh TimAI. Buat tipe serta komponen sementara sesuai CONTRACTS. Instalasi bersih, pemeriksaan tipe dan build lulus. |
| G01 | P00 | gemini/g01-konsep | Di docs/visual/g01/ buat mockup beranda dan detail TimAI dengan lebar 390 serta 1440, tampilan minim gerak, komposisi, token, dan interaksi utama. Tunjukkan nama serta karya sejak awal. |
| C02 | C01, G01 | chatgpt/c02-rute | Buat HTML empat proyek dari data kurasi, rute statis, beranda, tautan kembali dan metadata. Tautan langsung dan refresh berhasil dengan komponen sementara maupun final. |
| G02 | C01, G01 | gemini/g02-tampilan | Ganti komponen sementara dengan desain yang dipilih, kartu, detail, status data kosong, grid responsif dan inti statis. Gunakan kontrak C01. Tidak menunggu C02. |
| I01 | C02, G02 | chatgpt/i01-alur | Buktikan alur beranda → TimAI → refresh → kembali, akses empat detail, keyboard dan ponsel tanpa 3D. Kirim pratinjau ke Fajar sebelum merinci efek. |
| C03 | I01 | chatgpt/c03-data | Sinkronisasi publik hibrida, validasi data, heatmap, data ringkasan GitHub, fungsi cari dan filter, pemulihan state. Vitest mencakup API gagal, repo dikecualikan, perubahan slug dan filter gabungan. |
| G03 | I01 | gemini/g03-katalog | Tampilkan dasbor, legenda heatmap, filter, pencarian, status kosong dan pemulihan fokus dari data fixture. Ikuti antarmuka C01 agar PR dapat diuji sendiri. |
| C04 | C03, G03 | chatgpt/c04-interaksi | Hubungkan katalog nyata. Buat logika perintah terminal lokal, delapan lencana, pengaturan, penyimpanan dan status kunjungan. Pastikan data tetap bisa dibaca saat penyimpanan diblokir. |
| G04 | C03, G03 | gemini/g04-interaksi | Antarmuka terminal, dua cara membuka, lencana, kontrol kualitas, tombol inti statis, indikator vertikal dan kursor. Uji fokus, Esc dan sentuhan dengan adapter contoh. |
| C05 | C04, G04 | chatgpt/c05-integrasi | Hubungkan adapter interaksi ke UI. Siapkan statistik privat dan agregat publik, SEO lengkap, 404 dan workflow main serta sinkronisasi enam jam. Uji kegagalan dengan fixture, tanpa deploy. |
| G05 | C04, G04 | gemini/g05-core | Tambahkan Hybrid Core, gerak adaptif, transisi dan kontrol empat mode. Buktikan fallback WebGL, mode minim gerak serta pembersihan resource saat pindah halaman. |
| I02 | C05, G05 | chatgpt/i02-validasi | Jalankan seluruh matriks IMPLEMENTATION_PLAN.md pada revisi gabungan. Gemini meninjau hasil visual dan interaksi. Perbaikan oleh masing-masing pemilik melalui PR tersendiri. Catat SHA final, hambatan dan panduan operasional. |
| R01 | I02 | develop | Ajukan PR develop ke main dengan bukti pengujian dan rencana pemulihan. Fajar putuskan merge. Setelah masuk main, cek status deploy otomatis, URL detail, statistik dan jadwal. |

## Tiga momen keputusan Fajar

1. Setelah G01, pilih komposisi beranda dan keterbacaan mobile. Catat pilihan di Issue G01. Jika ada revisi besar, perbarui mockup sebelum G02.
2. Setelah I01, nilai seberapa cepat pengunjung dapat menemukan dan membuka proyek. Jika alur terasa membingungkan, perbaiki sebelum menambah efek berat.
3. Setelah I02, bandingkan pratinjau dengan spesifikasi, catat integrasi yang belum aktif dan putuskan apakah rilis sudah layak. Sesudah merge tidak ada persetujuan kedua untuk deploy otomatis.

## Aturan pengujian

Pengujian tiap tugas mengikuti kriteria baris dan seluruh pemeriksaan yang sudah tersedia pada fase itu. Tambahkan tes baru bersama fitur. Pada I02 jalankan instalasi dari lockfile, validasi skema, pemeriksaan tipe, lint, Vitest, build, Playwright terhadap hasil build, pemeriksaan metadata serta matriks visual. Catat hasil untuk 360, 768, 1280 dan 1920 piksel. Jangan menganggap mockup G01 cukup sebagai uji perangkat. Akun layanan yang belum dikonfigurasi dicatat terpisah dari tes fixture.
