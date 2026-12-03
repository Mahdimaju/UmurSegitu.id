# Design System & UI/UX Specification: UmurSegitu.id

| Atribut | Detail |
| :--- | :--- |
| **Produk** | UmurSegitu.id |
| **Arah Visual** | *Neo-Editorial Financial Brutalism* (Tajam, Mentah, Tanpa Basa-Basi) |
| **Prinsip Anti-Slop** | Tanpa gradien ungu-biru AI, tanpa ilustrasi vektor 3D generik, tanpa *glassmorphism* berlebihan, tanpa kartu mengambang dengan bayangan lembut yang membosankan. |
| **Target Viewport Utama** | Mobile-First (`360px` – `430px`, >85% trafik dari X & IG Story) |
| **Mode Warna** | Dark-First (`#09090B`) dengan aksen *Acid Volt* (`#D9F99D`) & *Signal Red* (`#FF3B30`) |

---

## 1. Filosofi Desain & Aturan Anti-Slop

**UmurSegitu.id** menjual realita finansial yang menohok, bukan aplikasi perbankan yang menenangkan. Antarmuka harus terasa seperti **struk realita**, **terminal data finansial**, dan **majalah investigasi**—bukan template *startup* generik.

### Daftar Larangan Keras (Anti-Slop Checklist)
1. **Dilarang memakai gradien dekoratif** (*purple/indigo/cyan glow*) di belakang hero atau tombol.
2. **Dilarang memakai `border-radius` berlebihan** (`rounded-2xl` / `rounded-3xl` pada kontainer data). Gunakan sudut tajam `0px` hingga `4px` (`rounded-none` / `rounded-sm`) untuk menegaskan kesan data mentah dan klinis.
3. **Dilarang memakai angka non-tabular.** Semua angka rupiah, usia, dan persentil **wajib** menggunakan `font-variant-numeric: tabular-nums` agar sejajar secara vertikal dan terasa seperti instrumen ukur presisi.
4. **Dilarang memakai ilustrasi dekoratif.** Ruang visual hanya diisi oleh tipografi kontras tinggi, garis pembatas `1px`, kurva distribusi data, dan elemen interaktif.
5. **Dilarang menyembunyikan kontras di balik teks abu-abu pudar.** Informasi penting harus memiliki rasio kontras minimal WCAG AA (`>= 4.5:1`).

---

## 2. Design Tokens

### 2.1 Palet Warna (Semantic Tokens)

Warna dirancang untuk memicu respons emosional yang spesifik: tenang namun dingin di latar belakang, tajam pada angka, dan memicu urgensi pada area perbandingan/paywall.

| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| `--bg-canvas` | `#09090B` | Latar belakang utama halaman (*Obsidian Black*). |
| `--bg-surface` | `#121215` | Latar belakang kartu data, input field, dan modal. |
| `--bg-surface-elevated` | `#1A1A1F` | State hover, pill pilihan aktif, dan header tabel. |
| `--border-subtle` | `#27272A` | Garis grid `1px` pemisah antar seksi (*hairline structural grid*). |
| `--border-strong` | `#3F3F46` | Border input aktif dan bingkai kartu skor. |
| `--text-primary` | `#FAFAFA` | Judul utama, angka rupiah, dan teks konten utama. |
| `--text-secondary` | `#A1A1AA` | Label form, metadata kota/profesi, dan subjudul. |
| `--text-muted` | `#71717A` | Disclaimer, timestamp, dan watermark. |
| `--accent-envy` | `#D9F99D` | **Acid Lime** — CTA utama, skor Top Percentile, highlight "Lebih Tinggi". |
| `--accent-alert` | `#FF3B30` | **Signal Red** — Skor di bawah median, penanda ketertinggalan, urgensi. |
| `--accent-amber` | `#F59E0B` | **Terminal Amber** — Badge paywall/Playbook terkunci & status QRIS pending. |

### 2.2 Tipografi

Menggabungkan karakter editorial yang tegas dengan font monospace untuk seluruh data kuantitatif.

* **Display & Headings:** `Plus Jakarta Sans` atau `Space Grotesk` (Weight: `700`, `800`). Tracking ketat (`-0.03em`) untuk kesan headline koran/editorial.
* **Body & UI Controls:** `Plus Jakarta Sans` (Weight: `400`, `500`, `600`).
* **Data, Rupiah, Persentil & Badge:** `JetBrains Mono` atau `IBM Plex Mono` (Weight: `500`, `700`, wajib `tabular-nums`).

| Skala | Ukuran (Mobile / Desktop) | Line-Height | Penggunaan |
| :--- | :--- | :--- | :--- |
| `display-xl` | `40px` / `64px` | `1.05` | Angka persentil besar (`TOP 18%`, `BAWAH 64%`). |
| `heading-lg` | `28px` / `40px` | `1.15` | Headline Landing Page. |
| `heading-md` | `20px` / `24px` | `1.25` | Judul langkah form & judul seksi *"Yang Lebih Muda"*. |
| `body-md` | `15px` / `16px` | `1.5` | Teks deskripsi, copywriting satir, dan studi kasus Playbook. |
| `mono-lg` | `24px` / `28px` | `1.2` | Input nominal rupiah & angka penghasilan profil. |
| `mono-xs` | `11px` / `12px` | `1.4` | Label uppercase (`USIA • KOTA • INDUSTRI`), tag, dan watermark. |

### 2.3 Spacing, Grid & Radius

* **Base Unit:** `4px` (`0.25rem`).
* **Container Maksimal:** `480px` (terpusat di desktop dengan bingkai vertikal `1px solid #27272A` agar pengalaman di desktop tetap fokus, tajam, dan menyerupai *mobile terminal*).
* **Padding Horizontal Mobile:** `16px` (`px-4`).
* **Border Radius:**
  * Kontainer & Kartu: `2px` (`rounded-[2px]`).
  * Tombol & Input: `4px` (`rounded`).
  * Badge/Pill: `2px` (kotak tegas, bukan kapsul bulat).

---

## 3. Arsitektur Layar & Wireframe Spesifik

### 3.1 Landing Page (`/`)
**Tujuan:** Memancing rasa penasaran dalam 3 detik dan mendorong klik ke `/cek` tanpa distraksi.

* **Top Bar (Height `48px`, border-bottom `1px`):**
  * Kiri: Wordmark `UMURSEGITU.ID` (Monospace, bold, uppercase).
  * Kanan: Indikator live dot hijau berkedip halus + teks `14.280 DATA MASUK`.
* **Hero Section (Above the Fold):**
  * Eyebrow tag: `[ KOMPARASI ANONIM • TANPA LOGIN ]`
  * Headline (`heading-lg`): *"Di umur segini, kamu di atas atau tertinggal?"*
  * Subheadline (`body-md`, `--text-secondary`): *"Masukkan angka aslimu secara anonim. Lihat posisimu dibanding orang seumuran di kotamu—dan intip mereka yang lebih muda tapi gajinya 3x lipat."*
  * **Primary CTA (Full-width, Height `52px`):** Latar `#D9F99D`, teks `#09090B`, font bold uppercase: `CEK POSISIMU SEKARANG →`
  * Micro-trust di bawah tombol: `100% Anonim • Tanpa Nama/Email • Selesai dalam 30 detik`
* **Live Ticker / Preview Strip (Di bawah Hero):**
  * 3 kartu mini horizontal yang melintas pelan menampilkan cuplikan data riil yang disanitasi:
    * `23 THN • BANDUNG • REMOTE DEV • RP 26 JT/BLN`
    * `25 THN • JAKARTA • PRODUCT • RP 19 JT/BLN`
    * `22 THN • SURABAYA • E-COMMERCE • RP 34 JT/BLN`

### 3.2 Form Input 3 Langkah (`/cek`) — *Zero-Friction Give-to-Get*
**Tujuan:** Tingkat penyelesaian (*completion rate*) $\ge 60\%$ di perangkat mobile dengan satu ibu jari (*thumb-friendly*).

* **Progress Bar:** Garis tipis `2px` di paling atas layar (`33%` → `66%` → `100%`) warna `#D9F99D`. Tanpa teks "Langkah 1 dari 3" yang memakan tempat; cukup kode monospace `01 / 03`.
* **Step 1 — Profil Dasar:**
  * **Usia:** Input angka besar di tengah dengan tombol cepat `-` / `+` atau *direct numeric keypad* (`inputmode="numeric"`).
  * **Kota/Kabupaten:** Combobox searchable yang langsung memunculkan kota populer di atas (Jakarta, Bandung, Surabaya, Yogyakarta, Medan, Semarang, Makassar, Banjarmasin, Denpasar).
  * **Status:** 4 tombol grid `2x2` (Karyawan, Freelancer, Pengusaha, Mahasiswa) dengan tinggi minimal `48px`.
* **Step 2 — Realita Finansial:**
  * **Penghasilan Bersih Bulanan (Rp):** Input monospace besar (`mono-lg`) dengan prefix `Rp` tetap dan auto-separator titik (`8.500.000`).
  * **Quick Preset Chips** di bawah input (untuk mempercepat tap): `UMR`, `5 Jt`, `10 Jt`, `20 Jt`, `50 Jt+`.
  * **Estimasi Total Tabungan & Aset Likuid (Rp):** Format identik dengan preset cepat (`< 5 Jt`, `25 Jt`, `100 Jt`, `500 Jt+`).
  * **Industri & Peran:** Dropdown industri standar + input opsional jabatan singkat.
* **Step 3 — Kontribusi Opsional & Gate Unlock:**
  * Pertanyaan singkat opsional: *"Dari mana sumber penghasilan utamamu atau side income terbesar?"* (textarea 2 baris, tombol *Lewati & Lihat Hasil* tersedia jelas).
  * **Sticky Bottom CTA:** `HITUNG PERSENTILKU →`
  * **Micro-Interaction Loading (1.2 detik):** Transisi teks terminal cepat agar terasa seperti pemrosesan data serius:
    1. `Membandingkan dengan data usia 26 di Bandung...`
    2. `Menghitung distribusi persentil...`
    3. `Mencari profil yang lebih muda...`

### 3.3 Halaman Hasil (`/hasil/[token]`) — *The Envy Engine*
Struktur vertikal dirancang dengan ritme psikologis: **Realita (Skor) → Validasi/Pamer (Share Card) → Iri Hati (Feed Lebih Muda) → Solusi (Paywall)**.

#### Blok 1: Scorecard Utama
* **Header:** `HASIL KOMPARASI • USIA 26 • BANDUNG`
* **Angka Persentil Besar (`display-xl`):**
  * Jika di atas median ($\ge 50\%$): Warna `#D9F99D` (`TOP 24%`).
  * Jika di bawah median ($< 50\%$): Warna `#FF3B30` (`BAWAH 64%`).
* **Kalimat Realita:** *"Penghasilanmu lebih rendah dari **64%** orang berusia 26 tahun di kotamu."*
* **Visualisasi Kurva Distribusi (Minimalis):** Grafik bar histogram 12 kolom (*spark-bar*) bergaya terminal. Kolom posisi pengguna disorot terang dengan penanda panah `KAMU DI SINI`.
* **Dual Metric Strip (Grid 2 kolom, border `1px`):**
  * Kiri: Persentil Penghasilan (`36th`).
  * Kanan: Persentil Tabungan (`42nd`).

#### Blok 2: Aksi Viral (Share Card CTA)
* Pratinjau mini kartu skor yang sudah dirender.
* Toggle privasi cepat: `[x] Sembunyikan Nama Kota` (Nominal Rupiah **tidak pernah** ditampilkan di kartu).
* 2 tombol sejajar:
  * Primary: `UNDUH KARTU IG STORY (9:16)`
  * Secondary: `BAGIKAN KE X (16:9)`

#### Blok 3: Feed "Yang Lebih Muda" (Envy Trigger)
* **Header Seksi:** `MEREKA LEBIH MUDA DARIMU` + Subteks: *"Profil anonim dengan usia $\le$ 26 tahun dan penghasilan 2x–5x lipat darimu."*
* **Anatomi Kartu Profil (Vertikal, border `1px solid #27272A`):**
  * **Bagian Terbuka (Tajam & Jelas):**
    * Baris atas: `USIA 23 THN • JAKARTA` | Badge warna `#D9F99D`: `3.2x LEBIH TINGGI`
    * Angka besar: `Rp 28.000.000 / bln`
    * Metadata: `Industri: Tech / SaaS • Status: Remote Employee`
  * **Bagian Terkunci (Curiosity Gap):**
    * Label: `JALUR KARIER, SKILL & SIDE INCOME`
    * Konten berupa teks asli yang diburamkan (`filter: blur(6px)`, `user-select: none`) dengan overlay ikon gembok tipis dan tombol pemicu: `BUKA RAHASIA MEREKA (RP 29.000) →`

#### Blok 4: Slot Afiliasi Kontekstual
* 1 blok tipis berlabel `[ REKOMENDASI RELEVAN ]` di bagian paling bawah agar tidak mengganggu hierarki paywall utama.

### 3.4 Modal Paywall QRIS & Pembaca Playbook
* **Bottom Sheet Modal (Mobile):** Muncul dari bawah saat pengguna mengetuk profil yang diburamkan.
* **Value Proposition Singkat (Tanpa Bahasa Marketing Lebay):**
  * *"Buka 25+ Playbook Anonim Top 10% (Usia 20–30)"*
  * 3 poin konkret: Riwayat loncatan gaji tahun ke tahun, *tech stack/skill* yang dibayar mahal, dan sumber *side income* riil.
  * Harga tegas: `Rp 29.000` — *Bayar sekali via QRIS. Akses langsung terbuka.*
* **Tampilan QRIS:** Kotak putih bersih (`#FFFFFF`) dengan padding `16px` khusus untuk kode QR agar 100% mudah dipindai oleh kamera/galeri aplikasi e-wallet, dilengkapi tombol `SIMPAN GAMBAR QRIS` dan indikator status pengecekan otomatis (*polling*).

---

## 4. Spesifikasi Generator Kartu Skor (`@vercel/og`)

Kartu skor adalah mesin akuisisi utama. Desainnya harus langsung dikenali di timeline X atau Instagram Story dalam 0,5 detik.

### Varian 1: Format IG Story (`1080 x 1920 px`) — Tema *Receipt / Brutalist Dark*
* **Latar:** `#09090B` dengan grid garis halus `1px` di tepi (margin aman `80px` dari atas/bawah agar tidak tertutup UI Instagram).
* **Header:** `UMURSEGITU.ID // DATA ANONIM`
* **Konten Tengah:**
  * Tag usia & kota: `USIA 26 • BANDUNG`
  * Angka raksasa di tengah: `BAWAH 64%` (warna `#FF3B30`) atau `TOP 18%` (warna `#D9F99D`).
  * Garis pemisah putus-putus (`- - - - - - - -`).
  * *Micro-copy* satir 2 baris (font besar, mudah dibaca tanpa zoom):
    * *"Di bawah 64% orang seumuranmu. Waktunya update CV atau cari side hustle."*
* **Footer:** `Cek posisimu secara anonim di umursegitu.id`

### Varian 2: Format X / Twitter (`1200 x 675 px`)
* Layout 2 kolom horizontal:
  * **Kolom Kiri (60%):** Angka persentil besar + *micro-copy* satir.
  * **Kolom Kanan (40%):** Mini histogram posisi pengguna + badge usia/kota + URL `umursegitu.id`.

---

## 5. Komponen UI & Micro-Interactions

1. **Tombol Utama (Tactile Brutalist):**
   * Default: Background `#D9F99D`, teks `#09090B`, border `1px solid #D9F99D`.
   * Active/Tap: `transform: translateY(1px)` dengan perubahan warna latar ke `#BEF264`. Tanpa efek ripple material yang lambat.
2. **Input Rupiah:**
   * Focus state: Border berubah tajam ke `#D9F99D` (`1px`), tanpa *outer blur glow* tebal.
   * Validasi error: Teks inline warna `#FF3B30` dalam font monospace di bawah input.
3. **Blurred Envy Card:**
   * Saat pengguna menyentuh area blur, muncul feedback mikro (*subtle shake* atau highlight border `#F59E0B`) yang langsung membuka modal Playbook.
4. **Aksesibilitas & Performa:**
   * Seluruh target sentuh (*touch target*) minimal `44x44px`.
   * Font dimuat via `next/font/google` dengan `display: swap` agar tidak terjadi *layout shift* (CLS = 0).
   * Animasi dibatasi hanya pada `transform` dan `opacity` (menghormati `prefers-reduced-motion`).