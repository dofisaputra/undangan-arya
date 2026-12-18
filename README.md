# Undangan Pernikahan Arya & Titin

Website undangan pernikahan digital — **Arya Maulana & Titin Barokah**, Jumat, 25 Desember 2026.
Tema **Sogan Klasik** dengan latar batik krem-maroon yang disesuaikan dari kain prewedding.

## Fitur

- Cover dengan slideshow foto & personalisasi nama tamu lewat `?to=`
- Countdown menuju hari akad
- Kutipan, profil mempelai, kisah (3 babak, teks)
- Detail akad & resepsi
- Galeri foto (carousel + mosaic + lightbox, swipe/keyboard)
- Kado digital (DANA) dengan tombol salin nomor
- Ucapan & RSVP tersambung Google Sheets
- Musik latar (Beautiful in White), navigasi bawah, animasi scroll

## Struktur

```
index.html
styles.css
script.js
config.js            <- URL Web App Apps Script
gunungan.svg         <- favicon & ornamen
assets/
  images/            <- gambar mobile (sampai 900px)
  images_hd/         <- gambar HD (sampai 1800px)
  audio/beautiful-in-white.mp3
apps-script/Code.gs  <- backend Google Sheets
```

## Preview lokal

Cukup buka `index.html` di browser, atau jalankan server statis:

```bash
npx serve .
```

## Data yang perlu dicek / dilengkapi

| Data | Lokasi |
|---|---|
| Jam resepsi | `index.html` (section `#event`) — belum diisi |

Tanggal pernikahan ada di `script.js` (`WEDDING_DATE`) dan teks di `index.html`.
Kado digital: DANA `085743142287` a.n. Arya Maulana.

## Ucapan & RSVP (Google Sheets)

Backend sudah tersambung: URL Web App Apps Script ada di `config.js` (`rsvpScriptUrl`), datanya
di spreadsheet **RSVP ARYA & TITIN** dengan dua tab:

- **Ucapan** — `Timestamp | Nama | Kehadiran | Ucapan` (diisi otomatis dari form tamu)
- **Daftar Tamu** — `Kode | Nama` (diisi manual)

Untuk link tamu ber-nama, isi **Daftar Tamu** lalu bagikan link dengan parameter `?to=kode`:

| Kode | Nama |
|---|---|
| budi | Bapak Budi Santoso |
| keluarga-wijaya | Keluarga Bapak Wijaya |

Contoh: `https://dofisaputra.github.io/undangan-arya/?to=budi`.
Jika `?to=` tidak ada atau kodenya tidak ada di sheet, cover menampilkan gunungan
dan nama "Tamu Undangan".

Kalau perlu deploy ulang / mengganti backend:
1. Buat Google Spreadsheet baru (tab dibuat otomatis).
2. **Extensions → Apps Script**, tempel isi `apps-script/Code.gs`, **Save**.
3. **Deploy → New deployment → Web app**: *Execute as* **Me**, *Who has access* **Anyone**.
4. Salin URL `/exec` ke `rsvpScriptUrl` di `config.js`.

## Hosting di GitHub Pages

Repo: `https://github.com/dofisaputra/undangan-arya`

Situs statis, cukup di repo GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
URL: `https://dofisaputra.github.io/undangan-arya/`.
Untuk domain sendiri (mis. `aryatitin.my.id`), tambahkan file `CNAME` berisi domain tersebut
dan atur DNS di registrar.

## Catatan aset

- `assets/audio/beautiful-in-white.mp3` adalah lagu latar (3:48, ~107 kbps). Ganti file ini jika ingin lagu lain.
- Gambar `assets/images/` (mobile) dan `assets/images_hd/` (HD) memakai nama file yang sama.
- `assets/images/batik.svg` adalah sumber tile batik; versi `.webp` dipakai di situs.
