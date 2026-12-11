# Snaply

Snaply adalah photobooth berbasis web yang berjalan di laptop. Pilih template, berpose di depan kamera, dan unduh hasilnya sebagai PNG — tanpa perlu mendaftar atau mengunggah foto ke mana pun.

## Prasyarat

- [Node.js](https://nodejs.org/) (versi LTS terbaru disarankan) dan npm.

## Menjalankan

```bash
npm install
npm run dev
```

Lalu buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`).

> Kamera hanya bisa dibuka di konteks aman: **localhost** atau **HTTPS**. Membuka file HTML langsung (`file://`) tidak akan bisa mengakses kamera.

## Jika kamera bermasalah

- **Izin ditolak:** izinkan akses kamera di browser, lalu tekan **"Coba Lagi"**.
- **Halaman tidak aman:** pastikan Snaply dibuka lewat `localhost` atau HTTPS, lalu tekan **"Coba Lagi"**.

## Cara pakai

1. Pilih template di galeri sebelah kiri.
2. Tekan **"Mulai Foto"** — sesi berjalan otomatis dengan hitung mundur 3 detik per jepretan. Tekan **"Berhenti"** untuk membatalkan di tengah jalan.
3. Setelah semua foto selesai, tekan **"Simpan Foto"** untuk mengunduh PNG, atau **"Ambil Ulang"** untuk mengulang dari awal.

## Template

- **Strip 4 Cherry** dan **Strip 4 Lavender** — strip vertikal 4 foto
- **Strip 3 Mint** — strip vertikal 3 foto
- **Grid 2×2** — grid 4 foto
- **Duet** — 2 foto bertumpuk
- **Polaroid** — 1 foto dengan bingkai ala Polaroid

## Perintah

| Perintah          | Fungsi                                      |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Jalankan server pengembangan Vite           |
| `npm run test`    | Jalankan seluruh test (Vitest)              |
| `npm run typecheck` | Periksa tipe TypeScript                     |
| `npm run lint`    | Lint kode dengan oxlint                     |
| `npm run build`   | Build produksi ke folder `dist/`            |

## Privasi

Semua foto diproses secara lokal di browser (canvas) dan tidak pernah dikirim atau diunggah ke server mana pun. File yang diunduh adalah satu-satunya salinan hasil jepretanmu.

## Struktur proyek

- `src/App.tsx` — perakitan booth dan orkestrasi sesi
- `src/components/` — `TemplateGallery`, `CameraStage`, `ResultPanel`, `TemplatePreview`
- `src/hooks/` — `useCamera` dan `useCaptureSession`
- `src/lib/` — mesin sesi, kamera, rendering template, geometri, stiker
- `src/data/templates.ts` — definisi semua template
- `src/types/` — tipe `TemplateDefinition`

## Roadmap

Fase 2 direncanakan menambahkan sisi admin dan penyimpanan berbasis Supabase. Detailnya belum ditentukan — README ini akan diperbarui saat fase tersebut dikerjakan.
