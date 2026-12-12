# Brute-Force Password Dashboard

**Versi:** `1.0.0` (lihat [Versioning](#versioning))  
**Mata kuliah:** Topics in Programming — Pertemuan 11

Dashboard edukatif berbasis **Vue 3 + TypeScript** untuk memvisualisasikan konsep brute-force password: penjelasan konsep, pro/kontra, simulasi iterasi, dan demo pencarian sandi. Antarmuka **dwibahasa** (Indonesia / English), tema **terang & gelap**, serta grafik yang **ramah buta warna**.

---

## Daftar isi

- [Tujuan proyek](#tujuan-proyek)
- [Fitur](#fitur)
- [Versioning](#versioning)
- [Stack teknologi](#stack-teknologi)
- [Struktur proyek](#struktur-proyek)
- [Cara kerja simulasi](#cara-kerja-simulasi)
- [Internasionalisasi & tema](#internasionalisasi--tema)
- [Pengembangan lokal](#pengembangan-lokal)
- [Build & preview produksi](#build--preview-produksi)
- [GitHub Pages](#github-pages)
- [Skrip npm](#skrip-npm)
- [Etika & batasan](#etika--batasan)
- [English summary](#english-summary)

---

## Tujuan proyek

Proyek ini **bukan** alat penyerangan. Tujuannya:

1. Menjelaskan apa itu brute-force dan **mengapa** metode ini dipakai dalam konteks audit, edukasi, dan pemulihan yang sah.
2. Menunjukkan bagaimana **ruang pencarian** (panjang sandi × charset) memengaruhi waktu dan biaya.
3. Memberi **animasi dan grafik** agar throughput dan jumlah iterasi mudah dipahami saat presentasi atau tugas kuliah.
4. Menyediakan static site yang dapat di-host di **GitHub Pages** tanpa backend.

---

## Fitur

| Area | Keterangan |
|------|------------|
| **Gambaran** | Definisi brute-force, alasan penggunaan, animasi karakter |
| **Pro & kontra** | Keuntungan dan kerugian dalam kartu terpisah |
| **Simulasi iterasi** | Target iterasi dapat diatur (mis. 2.000.000), charset, pause/resume, throughput, grafik garis |
| **Kapan cocok** | Use case etis (pentest berizin, edukasi, benchmark) |
| **Cek password** | Demo sandi `a–z` (maks. 8 karakter): hitung iterasi hingga cocok + grafik akumulasi |
| **Bahasa** | Indonesia & English |
| **Tema** | Light (aksen `#61E1FF`), dark, mode grafik color-blind friendly |

---

## Versioning

Proyek mengikuti **[Semantic Versioning 2.0.0](https://semver.org/)** (`MAJOR.MINOR.PATCH`), tercermin di field `version` pada `package.json`.

| Komponen | Kapan naik | Contoh |
|----------|------------|--------|
| **MAJOR** | Perubahan besar yang tidak kompatibel (alur UI baru, penghapusan fitur demo penting) | `1.0.0` → `2.0.0` |
| **MINOR** | Fitur baru yang tetap kompatibel (section baru, opsi charset, chart tambahan) | `1.0.0` → `1.1.0` |
| **PATCH** | Perbaikan bug, teks i18n, styling, performa batch tanpa mengubah kontrak fitur | `1.0.0` → `1.0.1` |

**Versi saat ini: `1.0.0`**

- Rilis awal: seluruh kriteria dashboard Pertemuan 11 (konten, simulasi, grafik, i18n, tema, GitHub Actions Pages).
- Tag Git (opsional): `v1.0.0` pada commit rilis stabil.
- Pra-rilis dapat memakai sufiks seperti `1.1.0-beta.1` jika diperlukan sebelum demo kuliah.

**Dependency versioning**

- Dependensi npm memakai rentang semver di `package.json` (mis. `^3.5.13` pada Vue): npm mengizinkan update **minor/patch** yang kompatibel saat `npm install`.
- `package-lock.json` (setelah install) mengunci versi pasti agar build di mesin lain dan di CI **reproducible**.
- Untuk presentasi stabil, commit `package-lock.json` dan hindari `npm update` besar menjelang deadline tanpa mengetes ulang `npm run build`.

**Versi runtime vs. dokumentasi**

- Versi aplikasi = `package.json` → `version`.
- Versi deploy GitHub Pages = artefak hasil workflow terakhir yang sukses; tidak memerlukan server-side version API.

---

## Stack teknologi

| Lapisan | Pilihan | Peran |
|---------|---------|--------|
| UI | Vue 3 | Komponen reaktif, SFC (`.vue`) |
| Bahasa | TypeScript | Tipe aman untuk logika brute-force & composables |
| Bundler | Vite 6 | Dev server cepat, build statis untuk Pages |
| Grafik | Chart.js + vue-chartjs | Grafik garis throughput & iterasi |
| Hosting | GitHub Pages + Actions | Deploy otomatis dari branch `main` / `master` |

Tidak ada database atau API: semua simulasi berjalan **di browser** (main thread dengan batch + `requestAnimationFrame` agar UI tetap responsif).

---

## Struktur proyek

```text
├── public/                 # Aset statis (favicon)
├── src/
│   ├── components/         # UI: header, konten, simulasi, chart
│   ├── composables/        # useI18n, useTheme (state global)
│   ├── i18n/messages.ts    # Teks EN & ID
│   ├── lib/bruteForce.ts   # indexToCandidate, batch, searchPasswordBatch
│   ├── styles/global.css   # CSS variables tema light/dark & color-blind
│   ├── App.vue
│   └── main.ts
├── .github/workflows/      # deploy-pages.yml
├── vite.config.ts          # base path GitHub Pages, alias @ → src
├── package.json            # versi proyek & dependensi
└── README.md
```

---

## Cara kerja simulasi

### 1. Simulasi iterasi (throughput)

- Setiap **indeks** `i` dipetakan ke string kandidat dengan skema odometer / gaya kolom Excel: `a`, `b`, …, `z`, `aa`, `ab`, …
- Simulasi **tidak** menghitung hash (MD5, bcrypt, dll.). Ini mengukur seberapa cepat browser dapat **menghasilkan dan menghitung** kandidat — proxy edukatif untuk “kecepatan tebakan”.
- Pekerjaan dipecah per **batch** (puluhan ribu iterasi per frame) lalu dijadwalkan ulang dengan `requestAnimationFrame`.
- Grafik garis memplot **percobaan per detik** pada sampel waktu berkala.

### 2. Cek password (berapa iterasi?)

- Hanya sandi demo: huruf kecil `a–z`, panjang 1–8.
- Pencarian berurutan lexicographic hingga kandidat sama dengan input atau ruang untuk panjang tersebut habis.
- **Iterasi diperlukan** (saat ketemu) = jumlah percobaan 1-based.
- **Indeks teoritis** = `passwordToIndex(sandi) + 1`, harus selaras dengan urutan enumerasi di atas (validasi internal untuk demo `ace`, dll.).

---

## Internasionalisasi & tema

- **Bahasa:** disimpan di memori aplikasi (`useI18n`); semua string ada di `src/i18n/messages.ts`.
- **Tema terang:** latar terang, aksen utama `#61E1FF`.
- **Tema gelap:** kontras tinggi, aksen tetap cyan untuk konsistensi merek edukatif.
- **Color-blind friendly:** palet grafik mengikuti prinsip kontras biru/oranye (Okabe–Ito) saat opsi diaktifkan; pro/kontra memakai ikon `+` / `−`, bukan hanya warna.

Preferensi tema dan color-blind disimpan di `localStorage` browser.

---

## Pengembangan lokal

**Persyaratan:** Node.js 18+ (disarankan 20 atau 22, sama dengan CI).

```bash
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`). Path `base` default development adalah `/` sehingga tidak perlu subpath repo saat dev.

---

## Build & preview produksi

```bash
npm run build
```

Output ada di folder `dist/`. Preview lokal dengan base path seperti GitHub Pages:

```powershell
# Windows PowerShell
$env:GITHUB_PAGES_BASE="/Brute-Force-Dashboard/"
npm run build
npm run preview
```

Jika nama repository GitHub berbeda, ganti `Brute-Force-Dashboard` atau set variabel lingkungan `GITHUB_PAGES_BASE` (workflow CI sudah memakai `/${{ github.event.repository.name }}/`).

---

## GitHub Pages

1. Push repositori ke GitHub.
2. **Settings → Pages → Build and deployment → Source:** pilih **GitHub Actions**.
3. Push ke branch `main` atau `master`, atau jalankan workflow **Deploy to GitHub Pages** secara manual.
4. Setelah sukses, situs tersedia di `https://<username>.github.io/<nama-repo>/`.

Workflow: `.github/workflows/deploy-pages.yml` — build dengan `npm ci` dan `npm run build`, lalu upload artefak `dist`.

---

## Skrip npm

| Skrip | Fungsi |
|-------|--------|
| `npm run dev` | Server pengembangan Vite dengan HMR |
| `npm run build` | Kompilasi TypeScript/Vue ke static assets di `dist/` |
| `npm run preview` | Melayani `dist/` secara lokal untuk uji production build |

---

## Etika & batasan

- Gunakan hanya untuk **pembelajaran**, demo kuliah, dan lingkungan yang **Anda miliki atau punya izin tertulis** untuk diuji.
- Jangan memasukkan sandi produksi atau data rahasia; demo berjalan sepenuhnya di klien dan tidak aman untuk rahasia nyata.
- Brute-force terhadap layanan pihak ketiga tanpa kontrak/izin dapat melanggar hukum dan kebijakan layanan.

---

## English summary

**Brute-Force Password Dashboard** (v**1.0.0**, [SemVer](https://semver.org/)) is a static Vue 3 + TypeScript educational site for Topics in Programming, Meeting 11. It explains brute-force concepts, pros/cons, ethical use cases, a configurable iteration throughput simulation with line charts, and a short lowercase password search demo. UI supports English/Indonesian, light/dark themes, and color-blind-friendly chart palettes. Deploy via GitHub Actions to GitHub Pages; simulations run client-side only and do not perform real hash cracking.

**Quick start:** `npm install` → `npm run dev` → `npm run build` for production.

---

## Lisensi & kontak

Proyek kuliah — sesuaikan lisensi dengan kebijakan institusi Anda jika akan dipublikasikan di GitHub publik.