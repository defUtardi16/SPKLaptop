# SPK Pemilihan Laptop — AHP & TOPSIS

Situs statis (tanpa build) untuk membantu memilih laptop dengan metode **AHP** (bobot dihitung langsung dari jawaban pengguna) dan **TOPSIS** (peringkat 718 laptop rilisan 2020–2026 dari 10 merek).

**Kelompok:** Agatha Pricelea Cahya Pradnya (1104230054), Lia Ananda (102052400040), Noor Jannah (102052400094), Nabiilah Selena Putri (102052430005), Nobel Pradnya Cahyanto (102052400077). Situs oleh Astrix16.

## Halaman
- `index.html`: isian kebutuhan (tujuan penggunaan, nilai 1–5 untuk 8 kriteria, anggaran), rekomendasi, katalog 718 laptop dengan filter merek, seri, kategori, tahun rilis, RAM, dan harga, dimuat bertahap 24 kartu (bisa dibandingkan sampai 3), bobot AHP, langkah TOPSIS, hasil survei per bagian, dan anggota kelompok.
- `metode.html`: penjelasan singkat AHP dan TOPSIS dengan simulasi yang berjalan saat di-scroll.

## Cara bobot dihitung
Semua berjalan di browser, tidak ada angka bobot yang disalin dari Excel.
1. Pengguna memberi nilai 1 (tidak penting) sampai 5 (sangat penting) untuk tiap kriteria.
2. Nilai dibandingkan secara berpasangan. Selisih 0, 1, 2, 3, 4 menjadi 1, 3, 5, 7, 9 di skala Saaty; arah sebaliknya memakai kebalikannya.
3. Tiap kolom matriks dibagi jumlahnya, lalu dirata-ratakan per baris (rumus yang sama dengan file Excel). λ maks, CI, dan CR ikut dihitung.
4. Bobot dikalikan dengan penyesuaian tujuan penggunaan, kemudian dinormalisasi menjadi 100%.
5. Laptop yang memenuhi syarat diperingkat dengan TOPSIS.

Untuk semua kombinasi jawaban, CR paling besar 0,040, jadi selalu di bawah batas 0,1. Matriks 15 responden dari Excel tetap ada sebagai pembanding di bagian Bobot AHP dan dipakai katalog sebelum pengguna mengisi nilai. Hasilnya sama dengan Excel (CR 0,0113).

Kuesioner tidak memuat perbandingan baterai dan berat, sehingga nilainya diasumsikan 1 (sama penting).

## Hasil survei (15 responden)
Angkanya diatur di konstanta `SV` dalam `assets/js/app.js` dan di bagian `#survei` pada `index.html`.
- **A. Masalah pengguna:** 13 dari 15 pernah kesulitan memilih laptop. Cara memilih terbanyak: membandingkan spesifikasi secara mandiri (5) dan membaca ulasan (4).
- **B. Kebutuhan terhadap website:** jumlah responden yang menjawab cukup membutuhkan sampai sangat membutuhkan untuk setiap fitur.
- **C. Bentuk hasil yang diminati:** tabel perbandingan (7) dan peringkat dilengkapi tabel (6).

## Fitur
- **Panel proses perhitungan**: setelah tombol hitung ditekan, tujuh langkah diputar dengan angka asli pengguna, dari nilai sampai laptop terpilih. Bisa dijeda, dilewati, diulang, atau dipilih per langkah.
- **Alasan pemilihan**: muncul hanya setelah tombol "Alasan pemilihan" ditekan.
- **Bobot langsung**: bagian "Bobot kriteria" berubah setiap kali satu nilai diisi.
- **Splash screen**: memuat font dan foto sambil menampilkan nama tim satu per satu. Situs dibuka setelah pengguna mengeklik, mengetuk, atau menekan Enter.
- **Kelompok**: daftar anggota di halaman utama. Untuk mengubah nama, sunting `#spTeam` dan `#crew` di `index.html`.
- **Klik laptop mana pun** (kartu katalog, juara, atau daftar runner-up) untuk membuka panel spesifikasi lengkap: prosesor, GPU, layar, port, konektivitas, baterai, OS, dan lainnya. Di bagian paling bawah ada **link ke halaman resmi produk**.
- **Backsound**: taruh file lagu (.mp3 dll.) di `assets/audio/`. Nama filenya muncul sebagai judul berjalan di tombol header, misalnya `Capital Cities - Safe And Sound.mp3`. Ganti file = judul ikut ganti. Beberapa file diputar bergantian. Lagu tetap berputar walau di-minimize, pindah tab, atau pindah halaman (beranda dan metode berganti tanpa reload). Tanpa file lagu, tombol suara tidak muncul. Detailnya ada di `assets/audio/README.txt`.
- Animasi: judul muncul per huruf dan terangkat di dekat kursor, sapuan radar di splash, bagian halaman naik seperti lembaran, grafik survei, percikan bentuk saat memberi nilai dan saat laptop terpilih, laptop yang menghadap kursor, kursor kustom, tombol magnet, marquee yang mengikuti kecepatan scroll, kartu bertumpuk, transisi antarhalaman, dan smooth scroll. Animasi berulang hanya berjalan saat terlihat di layar, dan semua animasi mati otomatis kalau perangkat memakai *reduce motion*.

## Struktur
```
index.html, metode.html
assets/css/style.css, live.css, metode.css
assets/css/shapes.css bentuk Material 3 yang berganti tiap putaran (dibuat oleh tools/shapes.py)
assets/js/data.js     data laptop, matriks AHP, fungsi AHP & TOPSIS
assets/js/specs.js    spesifikasi lengkap + link resmi 49 laptop utama
assets/js/catalog.js  database 669 model 2020–2026 (satu baris = satu laptop)
assets/js/photos.js   peta foto produk resmi (dibuat otomatis)
assets/images/db/     foto produk resmi database (WEBP)
tools/fetch_photos.py pengambil foto produk resmi
tools/shapes.py       pembuat shapes.css (jenis dan urutan bentuk diatur di ORDER)
.github/workflows/    GitHub Actions untuk mengambil foto baru
assets/js/app.js      logika halaman utama (isian, hasil, katalog)
assets/js/proses.js   panel proses perhitungan
assets/js/splash.js   splash screen dan pemuat aset
assets/js/radar.js    grafik segi delapan
assets/js/metode.js   simulasi scroll di metode.html
assets/js/fx.js       animasi bersama + backsound
assets/images/        foto produk
assets/audio/         taruh file lagu di sini (opsional)
```

## Upload ke GitHub Pages
1. Buat repository baru, lalu upload **isi** folder ini (bukan foldernya) ke branch `main`.
2. Buka **Settings → Pages**, pilih *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. Tunggu 1–2 menit, situs tersedia di `https://<username>.github.io/<nama-repo>/`.

## Catatan data
Harga dan skor adalah perkiraan. Spesifikasi diringkas dari halaman resmi produsen (Lenovo PSREF, ASUS/ROG, Acer, HP, Dell, MSI, Apple, Samsung, Huawei, Axioo) untuk konfigurasi yang umum dijual. Detail bisa berbeda per varian/SKU, sehingga perlu diperiksa kembali sebelum pembelian. Perbarui data di `assets/js/data.js` dan `assets/js/specs.js`.

### Database 2020–2026 (`assets/js/catalog.js`)
- Berisi 669 model tambahan (Lenovo 191, ASUS 133, Acer 86, HP 70, Dell 67, MSI 50, Apple 24, Samsung 20, Huawei 19, Axioo 9), total 718 bersama 49 laptop utama.
- Satu model = konfigurasi umum per generasi/kode model, bukan setiap SKU warna atau varian.
- Harga = perkiraan harga rilis di Indonesia. Jam baterai ditaksir dari kapasitas baterai (Wh) dan jenis prosesor.
- Skor prosesor dan GPU (0–100) memakai skala yang sama dengan 49 laptop utama.
- Model tanpa foto memakai ilustrasi netral (nama merek, seri, dan tahun), bukan foto produk.
- Link resmi menuju halaman produk atau pencarian di situs produsen (Lenovo PSREF, ASUS, Acer, HP, Dell, MSI, Apple, Samsung, Huawei, Axioo).
- Data tidak diperbarui otomatis. Untuk menambah laptop, tambahkan satu baris di `catalog.js` dengan urutan kolom yang dijelaskan di bagian atas file. Jumlah laptop di halaman ikut berubah sendiri.
- Saat menghitung TOPSIS, RAM di atas 32 GB dan SSD di atas 1 TB dihitung setara 32 GB / 1 TB, supaya laptop ekstrem (64 GB, 4 TB) tidak mendominasi peringkat.
### Foto produk resmi (`assets/images/db/`, `assets/js/photos.js`)
- Foto diambil dari server resmi tiap produsen, lalu disimpan di repository sebagai WEBP kecil (sekitar 30 KB per foto). Jadi situs tidak bergantung pada server produsen dan tetap gratis di GitHub Pages.
- Sumber: Lenovo PSREF, ASUS (data pencarian situs ASUS), Apple (halaman spesifikasi teknis), Acer (gambar model di server unduhan Acer), MSI, HP dan Dell (halaman dukungan produk), Huawei (halaman dukungan dan pencarian situs), Axioo (halaman produk axiooworld.com). Alamat asal tiap foto tercatat di `tools/photo_sources.json`.
- Foto adalah milik masing-masing produsen dan dipakai hanya untuk identifikasi model. Panel spesifikasi menulis "Foto produk dari situs resmi produsen" kalau fotonya ada, dan "ilustrasi" kalau belum.
- Saat ini 615 dari 669 model database sudah memakai foto resmi (Lenovo 174, ASUS 125, Acer 85, HP 69, Dell 66, MSI 50, Apple 23, Huawei 17, Axioo 6), ditambah 49 laptop utama, jadi 664 dari 718 laptop punya foto asli.
- 54 model masih memakai ilustrasi: semua Samsung (server Samsung menolak akses otomatis), beberapa Legion/V14 lama yang gambarnya tidak ada di PSREF, dan model lama yang halaman resminya sudah dihapus. Foto yang tidak pasti sama dengan modelnya sengaja tidak dipakai.
- Foto yang ternyata salah (bukan laptop yang dimaksud) dimasukkan ke `tools/photo_skip.json` supaya tidak diambil ulang.
- **Menambah foto otomatis (gratis):** workflow `.github/workflows/photos.yml` menjalankan `tools/fetch_photos.py` setiap Senin, setiap kali `catalog.js` atau `tools/photo_urls.json` berubah, atau manual lewat tab **Actions → Ambil foto produk laptop → Run workflow**. Foto baru langsung di-commit ke repository. Pastikan di **Settings → Actions → General → Workflow permissions** dipilih *Read and write permissions*.
- Lenovo, ASUS, Apple, dan Acer dicari otomatis dari nama model (Lenovo diberi jeda antar-permintaan supaya tidak diblokir PSREF). Untuk merek lain, tambahkan alamat gambar resmi ke `tools/photo_urls.json` dengan format `{"Nama laptop persis": "https://..."}`.
- Menjalankan di komputer sendiri: `pip install requests pillow`, lalu `python tools/fetch_photos.py` (opsi `--only Acer` untuk satu merek).

- Setelah mengubah file JS/CSS, naikkan angka `?v=` di `index.html` dan `metode.html` supaya browser pengunjung tidak memakai versi lama dari cache.
