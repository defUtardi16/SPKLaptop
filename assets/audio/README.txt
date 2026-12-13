BACKSOUND
=========
Taruh file lagu apa saja di folder ini (.mp3, .m4a, .ogg, .wav).
Nama file langsung jadi judul yang berjalan di tombol header. Contoh:

    Capital Cities - Safe And Sound.mp3   ->   "Capital Cities - Safe And Sound"

Ganti lagu = hapus file lama, upload file baru. Judulnya ikut berubah sendiri.
Kalau ada lebih dari satu file, lagu diputar bergantian (urut abjad).
Klik kanan tombol suara untuk loncat ke lagu berikutnya.
Lagu tetap berputar walau jendela di-minimize atau pindah tab.
Kalau folder ini tidak berisi lagu, tombol suara tidak ditampilkan.

Cara situs menemukan lagunya:
- Di GitHub Pages (username.github.io/nama-repo): isi folder dibaca otomatis
  lewat GitHub API. Repository harus public.
- Di komputer sendiri (misalnya "python -m http.server"): dibaca dari daftar folder.
- Kalau dua cara di atas tidak bisa (misalnya domain sendiri atau repo private),
  tulis nama filenya sebelum script fx.js di index.html dan metode.html:
    <script>window.SPK_SONGS=["Capital Cities - Safe And Sound.mp3"]</script>

Catatan:
- Setelah ganti lagu, buka ulang situs di tab baru (daftar lagu disimpan per tab).
- Pindah halaman (beranda <-> metode) tidak memuat ulang situs, jadi lagu
  terus mengalir tanpa putus. Hanya kalau situs di-refresh atau dibuka ulang,
  lagu lanjut dari detik yang sama setelah satu klik/tap (aturan browser).
- Pakai lagu yang kamu punya haknya atau berlisensi bebas.
- Ukuran ideal di bawah 3-5 MB per lagu supaya cepat dimuat.
