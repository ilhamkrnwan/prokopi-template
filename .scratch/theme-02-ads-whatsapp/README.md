# Pro Kopi · Espresso After Hours

Buka [`index.html`](index.html) langsung di browser atau gunakan preview Laragon. HTML, CSS, JavaScript, font, dan GSAP tersedia di folder ini. [Preview lokal](http://127.0.0.1/prokopi/.scratch/theme-02-ads-whatsapp/)

- [`index.html`](index.html) memuat seluruh section landing page.
- [`reseller.html`](reseller.html) membandingkan paket Starter, Pro, dan Distributor.
- Halaman pendukung meliputi [Beli Pro Kopi](beli-prokopi.html), [FAQ](faq.html), [Tentang Pro Kopi](about-us.html), dan [Kontak](contact-us.html).
- Dokumen dan status meliputi [Kebijakan Privasi](kebijakan-privasi.html), [Syarat & Ketentuan](syarat-ketentuan.html), dan [preview 404](404.html).
- [`styles.css`](styles.css) mengatur tema dan layout semua viewport.
- [`pages.css`](pages.css) mengatur layout reseller dan halaman pendukung.
- [`motion.js`](motion.js) mengatur typing judul, sapuan foto, kemunculan kartu saat scroll, menu seluler, galeri, dan pop-up video.
- [`DESIGN.md`](DESIGN.md) menyimpan palet, tipografi, komposisi, dan aturan revisi.
- [`references/`](references/) berisi tujuh gambar asli, catatan Dribbble, dan prompt aset hero.

Hero beranda memuat latar parallax espresso dengan komposisi desktop dan ponsel melalui `<picture>`. Footer memakai parallax pada foto bar, wordmark, dan biji kopi. GSAP dan ScrollTrigger 3.15.1 dimuat lokal. Reduced motion menampilkan konten secara langsung. Galeri dukungan reseller dapat digeser pada ponsel dan demo video terbuka setelah pengunjung memilih tombol putar.


## Catatan Varian `theme-02-ads-whatsapp`

Salinan dari `theme-01-espresso-after-hours` dengan penyesuaian bedah untuk traffic iklan media sosial end-user (pemilik cafe dan pemilik alat kopi rumahan) yang langsung mengarah ke WhatsApp:

- Mengangkat masalah espresso berbau tengik lewat foto residu kopi di kepala seduh. Palet, font, bento grid, galeri video, FAQ, dan footer mengikuti tema awal.
- Menjadikan tombol CTA Hero, tombol Header, dan tombol penutup langsung mengarah ke WhatsApp konsultasi kecocokan mesin (`6287885590088`) dengan pesan pre-fill kontekstual.
- Mempertahankan tombol pesan `450 g` dan `900 g` ke nomor order (`6285559474797`) dengan tambahan estimasi biaya per sesi (`±Rp500/sesi` dan `±Rp375/sesi`) serta penekanan batas fungsi produk (khusus minyak kopi, bukan descaler/steam wand).
- Menambahkan sticky WhatsApp bar khusus seluler (`<= 720px`) serta hook `prokopi_wa_click` ke `window.dataLayer` di `motion.js`.
- Preview lokal: `http://127.0.0.1/prokopi/.scratch/theme-02-ads-whatsapp/`
