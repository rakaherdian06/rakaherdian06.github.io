# The Green City Paradox

Situs presentasi Kelompok 4, PL4016 Analitika dan Informatika Perkotaan, ITB 2026.
Ketimpangan manfaat pendinginan RTH dan kerentanan panas di Surabaya.

Situs ini statis (HTML, CSS, JS tanpa build), jadi bisa langsung dipublikasikan dengan GitHub Pages.

## Isi folder

```
index.html              halaman utama
assets/css/site.css     gaya
assets/js/site.js       interaksi: daftar isi, tombol panah, pengganti tahun, tabel urut, perbesar gambar
assets/img/             peta dan grafik yang diambil dari slide
assets/slide-kelompok-4.pdf   slide asli untuk diunduh
.nojekyll               agar GitHub Pages tidak memproses folder dengan Jekyll
```

## Publikasi ke GitHub Pages

1. Buat repositori baru di github.com, misalnya `Urban-Analytics-Cooling-Gap`, dengan visibilitas Public.
2. Dari folder ini, jalankan:

   ```powershell
   git init
   git add .
   git commit -m "Situs The Green City Paradox"
   git branch -M main
   git remote add origin https://github.com/<username>/Urban-Analytics-Cooling-Gap.git
   git push -u origin main
   ```

   Alternatifnya, unggah seluruh isi folder lewat tombol **Add file → Upload files** di halaman repositori.
3. Di repositori, buka **Settings → Pages**. Pada **Build and deployment**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Setelah 1–2 menit, situs tersedia di `https://<username>.github.io/Urban-Analytics-Cooling-Gap/`.

## Cek lokal

```powershell
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Saat presentasi

- Tekan <kbd>→</kbd> atau <kbd>PageDown</kbd> untuk pindah ke bab berikutnya, dan <kbd>←</kbd> atau <kbd>PageUp</kbd> untuk kembali.
- Klik peta untuk memperbesarnya. Tekan <kbd>Esc</kbd> untuk menutup.
- Tombol tahun (2015, 2020, 2025) mengganti peta LST dan kepadatan penduduk.
- Kolom angka di tabel rekomendasi bisa diurutkan dengan diklik.

## Mengganti gambar

Peta diambil dari slide PDF. Untuk memakai ekspor peta resolusi tinggi dari QGIS, timpa file di `assets/img/` dengan nama yang sama.
