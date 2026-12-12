# Brute-Force Password Dashboard

**Versi:** `2.0.0` (lihat [Versioning](#versioning))  
**Repositori:** [FGhani27/MCS101-BruteForceSimulationDashboard](https://github.com/FGhani27/MCS101-BruteForceSimulationDashboard)  
**Mata kuliah:** Topics in Programming — Pertemuan 11

Dashboard edukatif **HTML + JavaScript (ES modules)** untuk memvisualisasikan brute-force password: konsep, pro/kontra, simulasi iterasi, cek sandi demo, animasi, dan grafik garis. **Dwibahasa** (Indonesia / English), tema terang & gelap, palet ramah buta warna. Dihost di **GitHub Pages** tanpa proses build.

**Live (setelah Pages aktif):** `https://fghani27.github.io/MCS101-BruteForceSimulationDashboard/`

---

## Daftar isi

- [Tujuan proyek](#tujuan-proyek)
- [Fitur](#fitur)
- [Versioning](#versioning)
- [Stack teknologi](#stack-teknologi)
- [Struktur proyek](#struktur-proyek)
- [Cara kerja simulasi](#cara-kerja-simulasi)
- [Internasionalisasi & tema](#internasionalisasi--tema)
- [Menjalankan lokal](#menjalankan-lokal)
- [GitHub Pages & CI](#github-pages--ci)
- [Push ke GitHub](#push-ke-github)
- [Etika & batasan](#etika--batasan)
- [English summary](#english-summary)

---

## Tujuan proyek

1. Menjelaskan **apa itu brute-force** dan **mengapa** dipakai (audit, edukasi, pemulihan berizin).
2. Menunjukkan dampak **ruang pencarian** terhadap waktu dan throughput.
3. Menyediakan **animasi** dan **grafik garis** untuk presentasi/tugas.
4. Static site murni — cocok untuk GitHub Pages (kriteria HTML/JavaScript).

---

## Fitur

| Kriteria | Implementasi |
|----------|----------------|
| Penjelasan & why brute-force | `#intro` + daftar alasan + animasi karakter |
| Pro & cons | `#proscons` — kartu terpisah (+ / −) |
| Simulasi generate (mis. 2 juta iterasi) | `#simulate` — pause/resume, throughput, strip animasi, Chart.js |
| Kapan cocok dipakai | `#usecases` + peringatan etis |
| EN / ID | `js/messages.js`, toggle di header |
| HTML + JS untuk Pages | `index.html`, `css/`, `js/` — tanpa Vue/Vite |
| Light / dark, CB-friendly, `#61E1FF` | `css/styles.css`, `js/theme.js` |
| Cek password + grafik | `#crack` — iterasi hingga cocok |
| README & versioning | Bagian ini + `js/version.js` |

---

## Versioning

Mengikuti **[Semantic Versioning 2.0.0](https://semver.org/)**.

| Versi | Ringkasan perubahan |
|-------|---------------------|
| **2.0.0** | Refactor penuh ke **HTML + JavaScript**; deploy static `_site` di GitHub Actions; menghapus ketergantungan build Vue/Vite. |
| **1.0.0** | Rilis awal berbasis Vue 3 + TypeScript + Vite (digantikan oleh 2.0.0). |

**Sumber versi runtime:** `js/version.js` → `APP_VERSION` (tampil di footer).  
**Aturan bump:**

| Komponen | Kapan |
|----------|--------|
| MAJOR | Perubahan besar tidak kompatibel |
| MINOR | Fitur baru kompatibel |
| PATCH | Perbaikan bug / teks / styling |

**Chart.js (CDN):** pin major di `index.html` (`chart.js@4.4.7`). Update minor CDN hanya setelah uji manual di browser.

---

## Stack teknologi

| Lapisan | Teknologi |
|---------|-----------|
| Markup | HTML5 |
| Gaya | CSS3 (custom properties) |
| Logika | JavaScript ES modules (`js/*.js`) |
| Grafik | [Chart.js](https://www.chartjs.org/) via jsDelivr CDN |
| Hosting | GitHub Pages + Actions |

Tidak ada `npm install` wajib untuk menjalankan atau deploy.

---

## Struktur proyek

```text
├── index.html           # Halaman tunggal
├── favicon.svg
├── .nojekyll            # Izinkan path/folder _ di GitHub Pages
├── css/styles.css       # Tema light/dark, layout, animasi
├── js/
│   ├── app.js           # UI, simulasi, i18n
│   ├── bruteForce.js    # Enumerasi & batch
│   ├── messages.js      # EN / ID
│   ├── charts.js        # Wrapper Chart.js
│   ├── theme.js         # Tema & localStorage
│   └── version.js       # APP_VERSION
├── .github/workflows/deploy-pages.yml
└── README.md
```

---

## Cara kerja simulasi

### Iterasi (throughput)

- Indeks `i` → kandidat string (odometer: `a` … `z`, `aa`, …) via `indexToCandidate`.
- **Bukan** cracking hash — hanya mengukur kecepatan generate di browser.
- Batch + `requestAnimationFrame` agar UI responsif.
- Grafik: percobaan/detik dari waktu ke waktu.

### Cek password

- Sandi demo: `a–z` kecil, panjang 1–8.
- Pencarian lexicographic hingga cocok; tampilkan **iterasi** dan **indeks teoritis** (`passwordToIndex + 1`).

---

## Internasionalisasi & tema

- Bahasa: `localStorage` key `bf-dashboard-locale`.
- Tema: `bf-dashboard-theme` (`light` | `dark`); aksen light **`#61E1FF`**.
- Color-blind: atribut `data-cb="1"` — palet grafik Okabe–Ito.

---

## Menjalankan lokal

ES modules membutuhkan **HTTP server** (bukan `file://`).

**Python:**

```bash
python -m http.server 8080
```

Buka `http://localhost:8080`

**VS Code / Cursor:** ekstensi *Live Server* → buka `index.html`.

---

## GitHub Pages & CI

Workflow: `.github/workflows/deploy-pages.yml`

1. Trigger: push ke `main` atau `master`, atau *workflow_dispatch*.
2. Membuat folder `_site` berisi hanya: `index.html`, `favicon.svg`, `.nojekyll`, `css/`, `js/`.
3. Deploy ke GitHub Pages.

**Setup sekali di GitHub:**

1. **Settings → Pages → Build and deployment → Source:** GitHub Actions.
2. Pastikan workflow *Deploy to GitHub Pages* sukses (hijau).

Nama repo: `MCS101-BruteForceSimulationDashboard` → URL proyek:  
`https://<username>.github.io/MCS101-BruteForceSimulationDashboard/`

---

## Push ke GitHub

Pastikan Git login sebagai pemilik repo (**FGhani27**). Error `403 denied to fajaraghani` berarti kredensial Windows masih akun lain — ganti di *Credential Manager* atau push ke **fork** lalu buka PR.

```powershell
git add .
git commit -m "refactor: HTML/JS dashboard v2.0.0 for GitHub Pages"
git pull origin main --rebase
git push origin main
```

Jika `main` di remote punya commit hanya CI tanpa kode lama, rebase/merge biasanya aman.

---

## Etika & batasan

Hanya untuk pembelajaran dan sistem yang Anda miliki atau punya **izin tertulis** untuk diuji.

---

## English summary

**Brute-Force Password Dashboard v2.0.0** is a static HTML + JavaScript educational site (Meeting 11). It covers brute-force concepts, pros/cons, ethical use cases, a configurable iteration simulator with line charts, and a lowercase password search demo. Bilingual UI, light/dark themes, color-blind-friendly charts. Deployed via GitHub Actions to GitHub Pages with no build step.

**Local:** serve the repo root over HTTP and open `index.html`.