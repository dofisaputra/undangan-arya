# Undangan Pernikahan Arya & Titin

Website undangan pernikahan digital — **Arya Maulana & Titin Barokah**, Jumat, 25 Desember 2026.
Tema **Sogan Klasik** dengan latar batik krem-maroon yang disesuaikan dari kain prewedding.

## Fitur

- Cover dengan slideshow foto & personalisasi nama tamu lewat `?to=`
- Countdown menuju hari akad
- Kutipan, profil mempelai, kisah (3 babak, teks)
- Detail akad & resepsi
- Galeri foto (carousel + mosaic + lightbox, swipe/keyboard)
- Kado digital dengan tombol salin nomor rekening
- Ucapan & RSVP (Google Sheets, dengan fallback lokal di browser)
- Musik latar, navigasi bawah, animasi scroll

## Struktur

```
index.html
styles.css
script.js
config.js            <- tempel URL Apps Script di sini
gunungan.svg         <- favicon & ornamen
assets/
  images/            <- gambar mobile (sampai 900px)
  images_hd/         <- gambar HD (sampai 1800px)
  audio/backsound.mp3
apps-script/Code.gs  <- backend Google Sheets
```

## Preview lokal

Cukup buka `index.html` di browser, atau jalankan server statis:

```bash
npx serve .
```

## Data yang masih dummy (ganti sebelum dibagikan)

| Data | Lokasi |
|---|---|
| Jam & lokasi akad/resepsi | `index.html` (section `#event`) |
| Link Google Maps | `index.html` (`href="#"` pada tombol "Lihat Lokasi") |
| Username Instagram | `index.html` (link `.ig-link`) |
| Rekening kado | `index.html` (section `#gift`) |
| Hashtag | `index.html` (footer) |

Tanggal pernikahan ada di `script.js` (`WEDDING_DATE`) dan teks di `index.html`.

## Hubungkan Ucapan & RSVP ke Google Sheets

1. Buat Google Spreadsheet baru. (Sheet `Ucapan` dan `Daftar Tamu` akan dibuat otomatis.)
2. Buka **Extensions → Apps Script**, hapus isi default, tempel isi `apps-script/Code.gs`, lalu **Save**.
3. **Deploy → New deployment → Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
   - Deploy, izinkan akses, salin URL yang berakhiran `/exec`.
4. Tempel URL tersebut ke `config.js`:

   ```js
   window.INVITATION_CONFIG = {
       rsvpScriptUrl: 'https://script.google.com/macros/s/XXXXXXXX/exec'
   };
   ```

5. Isi sheet **Daftar Tamu** (baris pertama header, jangan dihapus):

   | Kode | Nama |
   |---|---|
   | budi | Bapak Budi Santoso |
   | keluarga-wijaya | Keluarga Bapak Wijaya |

   Lalu bagikan link dengan parameter: `https://domain-anda/?to=budi`.
   Jika `?to=` tidak ada, cover menampilkan gunungan dan nama "Tamu Undangan".

Selama `rsvpScriptUrl` masih kosong, ucapan & RSVP disimpan di `localStorage` browser
(hanya terlihat di perangkat yang sama) — cukup untuk mencoba tampilan.

## Hosting di GitHub Pages

```bash
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```

Lalu di repo GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
Untuk domain sendiri (mis. `aryatitin.my.id`), tambahkan file `CNAME` berisi domain tersebut
dan atur DNS di registrar.

## Catatan aset

- `assets/audio/beautiful-in-white.mp3` adalah lagu latar (3:48, ~107 kbps). Ganti file ini jika ingin lagu lain.
- Gambar `assets/images/` (mobile) dan `assets/images_hd/` (HD) memakai nama file yang sama.
- `assets/images/batik.svg` adalah sumber tile batik; versi `.webp` dipakai di situs.
