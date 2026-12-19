# Espresso After Hours

Landing page Pro Kopi dengan suasana bar espresso setelah tutup. Adegan utama menampilkan sisa minyak kopi di kepala seduh, cangkir espresso, dan cahaya tembaga di atas latar burgundi. Bagian setelah hero memakai bidang krem hangat agar produk, harga, dan petunjuk mudah dipindai.

## Warna

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| Espresso | `#380000` | Identitas gelap dan bidang transisi |
| Dark coffee | `#1e0000` | Footer, lapisan kontras hero, teks tombol oranye |
| Coffee | `#724123` | Tautan dan teks pendukung pada latar terang |
| Orange | `#f97211` | CTA utama dan aksen gerak |
| Cream | `#f5eeea` | Latar halaman |
| Paper | `#fffaf5` | Bidang foto dan blok baca |
| Copper wash | `#eed7c3` | Variasi bagian galeri dan manfaat |
| White | `#ffffff` | Teks pada bidang gelap |

Gunakan teks espresso di atas tombol oranye. Target kontras minimal 4,5:1 untuk teks biasa dan 3:1 untuk teks besar. Tombol dan menu utama memakai area sentuh minimal 44 px. Fokus keyboard harus terlihat di latar terang maupun gelap.

## Tipografi dan tata letak

- Barlow Condensed untuk headline editorial, Open Sans untuk isi dan kontrol. Tetapkan ukuran headline dengan `clamp()`. Isi panjang dibatasi sekitar 60–68 karakter per baris.
- Foto memenuhi lebar hero. Pada desktop, pesan dan CTA berada di kiri dan detail mesin terlihat di kanan. Pada ponsel, detail mesin mengisi bagian atas lalu foto memudar ke latar gelap di belakang pesan dan CTA.
- Setelah hero, susunan bergerak dari solusi dan panduan ke katalog, demo, Instagram, FAQ, konsultasi, lalu footer. Ukuran dan harga harus terbaca langsung pada kartu produk.
- Cari variasi lewat susunan foto, bidang warna, dan pacing. Gunakan dua kartu katalog untuk dua kemasan yang benar-benar tersedia.

## Foto dan gerak

- Hero memakai foto berformat lebar untuk desktop dan potongan dekat untuk ponsel. Masing-masing tersedia dalam dua ukuran WebP. Foto memiliki teks alternatif.
- ScrollTrigger menggeser latar hero, serta foto bar, wordmark, dan biji kopi di footer, pada laju yang berbeda. Teks dan tautan tetap stabil. `prefers-reduced-motion` dan HTML dasar menampilkan komposisi statis.
- Galeri memakai demo Pro Kopi dan teks yang menjelaskan tujuan setiap tautan. Foto katalog dan identitas diambil dari aset Prokopi saat ini.

## Rules untuk revisi scratch

1. Edit HTML, CSS, dan JavaScript langsung di folder scratch ini. Pertahankan aset, data, dan halaman WordPress produksi di luar batas scratch.
2. Simpan materi rujukan di `references/`. Masukkan ke preview hanya aset Pro Kopi atau aset hero yang dibuat untuk tema ini.
3. Pertahankan komponen dasar semantik. Gunakan tautan untuk berpindah tujuan, `<details>` untuk FAQ, serta fallback scroll untuk galeri.
4. Jaga integritas harga, kemasan, petunjuk, dan kanal penjualan. Gunakan demonstrasi dan Instagram sebagai bukti penggunaan.
5. Uji 320, 390, 768, dan 1440 px. Periksa loading gambar, keterbacaan hero, navigasi keyboard, scroll, dan preferensi reduced motion setelah revisi.
