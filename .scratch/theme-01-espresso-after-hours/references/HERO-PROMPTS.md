# Aset hero · Espresso After Hours

Empat aset dibuat terpisah menggunakan ImageGen bawaan. Komposisi akhir disusun di HTML dan CSS, sehingga pemotongan, urutan, dan kedalaman setiap lapisan bisa diubah sendiri-sendiri.

| File | Prompt final yang dipakai | Kedalaman |
| --- | --- | --- |
| [`01-bar.webp`](../assets/hero/01-bar.webp) | Fotografi lebar bar espresso Indonesia setelah tutup, konter walnut, pantulan mesin di sisi kanan, lampu amber dan bayangan burgundi. Sisi kiri gelap dan kosong untuk teks. Pelat latar saja, tanpa kemasan, orang, atau tulisan. | `0.20` |
| [`02-deck.webp`](../assets/hero/02-deck.webp) | Isolasi baki espresso rendah dari baja gelap dan walnut, sudut frontal rendah, bidang atas terlihat, tepian refleksi tembaga. Cutout transparan, tanpa produk atau meja. | `0.53` |
| [`03-pack.webp`](../assets/hero/03-pack.webp) | Edit foto kemasan Pro Kopi menjadi cutout transparan. Pertahankan bentuk jar putih, tutup, identitas Pro Kopi, dan keterangan utama. Sederhanakan label menjadi “PROFESSIONAL COFFEE MACHINE CLEANER”, “Pembersih Mesin Kopi Profesional”, dan “450 g”. Lampu dari kiri dengan aksen tembaga dan tanpa latar. | `0.42` |
| [`04-beans.webp`](../assets/hero/04-beans.webp) | Foto makro biji sangrai di sudut bawah kiri dan kanan, refleksi espresso gelap dan tembaga. Sisakan ruang transparan di tengah dan atas untuk produk. | `0.90` |

Render kemasan hero merupakan ilustrasi editorial mengikuti foto Pro Kopi. Katalog memakai foto kemasan yang sudah tersedia pada situs Prokopi. Logo, media katalog, dan poster demo disalin dari aset WordPress lokal. Tiga cutout WebP mempertahankan kanal alpha.

Gunakan `data-depth` di `index.html` untuk menyetel jarak saat scroll. `data-pointer` mengatur gerak responsif terhadap pointer desktop. Atur posisi awal tiap lapisan di `styles.css`.
