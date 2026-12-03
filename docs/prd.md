# Product Requirements Document (PRD): UmurSegitu.id

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | UmurSegitu.id |
| **Versi Dokumen** | 1.0 (MVP Blueprint) |
| **Status** | Draft Siap Eksekusi |
| **Target Rilis MVP** | 2 Minggu (14 Hari Kerja) |
| **Model Bisnis** | Freemium Paywall (One-Time Micro-Transaction) & Afiliasi Kontekstual |

---

## 1. Ringkasan Eksekutif & Visi Produk

### 1.1 Pernyataan Masalah
Dewasa muda Indonesia (usia 20–35 tahun) sering mengalami kecemasan finansial dan rasa penasaran sosial mengenai posisi ekonomi mereka dibanding teman sebaya. Data survei gaji resmi biasanya terlalu umum, lambat diperbarui, atau bias terhadap korporasi besar di Jakarta. Media sosial justru memperburuk distorsi karena hanya menampilkan gaya hidup yang dikurasi, bukan data finansial riil.

### 1.2 Solusi
**UmurSegitu.id** adalah platform web komparasi pencapaian finansial secara anonim berbasis mekanisme *give-to-get*. Pengguna wajib menyumbangkan data penghasilan dan aset mereka secara anonim untuk membuka skor persentil lokal (berdasarkan usia dan kota) serta feed profil **"Yang Lebih Muda"** yang berpenghasilan jauh lebih tinggi.

### 1.3 Psikologi Inti (The Envy Loop)
1. **Trigger (Penasaran):** Melihat kartu skor persentil orang lain di X atau Instagram Story.
2. **Action (Give-to-Get):** Mengisi data usia, kota, profesi, gaji, dan tabungan dalam waktu kurang dari 45 detik.
3. **Variable Reward (Realita & Iri):** Mendapat posisi persentil riil + melihat profil anonim yang lebih muda namun berpenghasilan 2x–5x lipat.
4. **Conversion (Urgensi):** Membayar mikro-transaksi untuk membuka *Playbook* (riwayat karier, *skill*, dan *side income* dari kelompok Top 10%) atau membagikan kartu skornya sendiri.

---

## 2. Target Pengguna & Personas

1. **First Jobber / Early Career (21–26 tahun):** Ingin tahu apakah gajinya di bawah standar pasar atau tertinggal dari angkatan kuliahnya. Sangat responsif terhadap konten perbandingan "lebih muda tapi lebih kaya".
2. **Mid-Career Climber (27–34 tahun):** Sedang mengevaluasi pindah kerja, pindah industri, atau mencari sumber penghasilan tambahan. Bersedia membayar nominal kecil (Rp 25.000–Rp 49.000) untuk data karier yang konkret.
3. **High-Earner Anonim (Top 10%):** Termotivasi oleh validasi terselubung (*humble bragging* anonim) dengan membagikan kartu skor persentil tinggi ke media sosial tanpa mengungkap identitas asli.

---

## 3. Ruang Lingkup Produk (Scope)

| Prioritas | Fitur | Masuk MVP (v1.0) | Post-MVP (v1.1+) |
| :--- | :--- | :---: | :---: |
| **P0 (Wajib)** | Form Input Anonim (*Give-to-Get* Gate) | Ya | - |
| **P0 (Wajib)** | Engine Skor Persentil Hibrida (Baseline UMR + Crowdsourced) | Ya | - |
| **P0 (Wajib)** | Feed "Yang Lebih Muda" (Sebagian Blur/Terkunci) | Ya | - |
| **P0 (Wajib)** | Generator Kartu Skor Persentil (Download PNG / Share Story & X) | Ya | - |
| **P1 (Monetisasi)** | Paywall Pembuka "Playbook" Top 10% via QRIS | Ya | - |
| **P1 (Integritas)** | Filter Outlier & Rate Limiting Anti-Spam | Ya | - |
| **P2 (Growth)** | Komparasi Spesifik per Profesi/Industri & Kota Tier 2/3 | - | Ya |
| **P2 (Trust)** | Badge "Terverifikasi" via Upload Slip Gaji/Mutasi yang Diblur AI | - | Ya |
| **P2 (Retention)** | Pengingat Tahunan ("Cek Kenaikan Persentilmu di Usia Baru") | - | Ya |

---

## 4. Alur Pengguna Utama (User Flows)

### 4.1 Alur Inti (Cold Visitor ke Share/Paywall)
1. **Landing Page (`/`):** Hero tajam dengan satu CTA utama (*"Cek Posisimu Sekarang"*) dan pratinjau live counter jumlah data yang sudah masuk.
2. **Input Stepper (`/cek`):** Form 3 langkah cepat tanpa login/registrasi:
   * *Step 1 (Profil):* Usia (18–55), Kota/Kabupaten Domisili, Status (Mahasiswa, Karyawan, Freelancer, Pengusaha).
   * *Step 2 (Finansial):* Penghasilan bersih bulanan (Rp), Estimasi total tabungan/aset likuid (Rp), Industri & Jabatan singkat.
   * *Step 3 (Opsional - Bonus Kontribusi):* Sumber penghasilan utama/sampingan singkat (dipakai untuk kurasi *Playbook*).
3. **Processing & Gate Unlock:** Data divalidasi, disimpan, dan `session_token` disimpan di HTTP-only cookie / LocalStorage agar pengguna tidak perlu mengisi ulang.
4. **Halaman Hasil (`/hasil/[token]`):**
   * **Blok 1 (Skor Utama):** Persentil penghasilan & tabungan dibanding kelompok usia dan kota yang sama.
   * **Blok 2 (Share Card CTA):** Tombol satu klik untuk mengunduh kartu skor bergaya minimalis/tajam (rasio 9:16 untuk IG Story dan 16:9 untuk X).
   * **Blok 3 (Feed "Yang Lebih Muda"):** 5–8 kartu profil anonim dengan usia $\le$ usia pengguna dan penghasilan $2\times$ hingga $5\times$ lebih tinggi. Detail *jalur karier & side income* disamarkan (*blurred overlay*).
5. **Konversi Paywall:** Klik *"Buka Rahasia Jalur Karier Mereka"* memunculkan modal pembayaran QRIS (Rp 29.000) untuk membuka akses penuh *Playbook* pada kategori usia/industri terkait.

---

## 5. Spesifikasi Fitur Fungsional

### F1: Form Input Anonim & Anti-Junk Validation
* **Tanpa Login:** Mengurangi friksi pengisian serendah mungkin.
* **Format Input Uang:** Auto-format pemisah ribuan (contoh: `8.500.000`) dengan *quick presets* untuk mempercepat input di perangkat mobile.
* **Validasi Logika:**
  * Usia wajib antara $18$ sampai $60$.
  * Penghasilan bulanan minimal Rp 0 dan maksimal wajar Rp 500.000.000 untuk masuk hitungan otomatis. Input di atas Rp 150.000.000/bulan otomatis ditandai `needs_review = true` agar tidak langsung merusak kurva persentil akibat entri iseng (*trolling*).

### F2: Engine Kalkulasi Persentil Hibrida (Solusi Cold Start)
Pada hari-hari pertama saat jumlah sampel di kota tertentu masih sedikit (misalnya $N < 30$), perhitungan murni dari data pengguna tidak akan akurat. Sistem menggunakan model hibrida antara kurva distribusi *baseline* (berbasis data UMR/BPS & survei gaji publik) dan data riil pengguna:

$$P_{\text{final}} = (1 - w) \cdot P_{\text{baseline}} + w \cdot P_{\text{crowd}}$$

Dengan bobot kepercayaan $w$ ditentukan oleh jumlah sampel riil $N$ pada segmen usia dan wilayah tersebut:

$$w = \min\left(1, \frac{N}{50}\right)$$

* Jika $N = 0$, sistem $100\%$ memakai distribusi *baseline* log-normal berdasarkan UMR kota tersebut.
* Jika $N = 25$, bobot $50\%$ *baseline* dan $50\%$ data riil.
* Jika $N \ge 50$, skor sepenuhnya menggunakan data riil dari database.

### F3: Feed "Yang Lebih Muda" (Envy Engine)
* Query mengambil maksimal 8 entri dari database dengan kriteria:
  * `age <= user_age` (prioritaskan `age < user_age` jika tersedia).
  * `monthly_income >= user_income * 1.8` dan `monthly_income <= user_income * 6`.
  * `is_flagged = false`.
* **Informasi Terbuka (Gratis):** Usia, Kota, Industri, Rentang Penghasilan (misal: *"23 thn • Remote Tech • Rp 24 jt/bln"*).
* **Informasi Terkunci (Paywall):** Rincian peran spesifik, riwayat loncatan gaji, *tech stack/skill* utama, dan rincian *side income*.

### F4: Generator Kartu Skor (Viral Engine)
* Merender gambar secara dinamis di sisi server (Edge) dengan pilihan tema visual (misal: *Brutalist Dark* dan *Receipt Style*).
* Isi kartu:
  * Usia & Kota (bisa di-*toggle* sembunyikan kota).
  * Angka Persentil Besar (misal: **TOP 18%** atau **BAWAH 62%**).
  * *Micro-copy* satir yang menyesuaikan skor (contoh: *"Lebih tinggi dari 74% umur 25 tahun di kotamu. Aman buat pamer tipis."* atau *"Di bawah 68% umur 25 tahun. Saatnya cek lowongan baru."*).
  * Watermark halus `umursegitu.id` di bagian bawah.
* **Keamanan Privasi Kartu:** Nominal rupiah asli **tidak pernah** dicetak di kartu secara default agar pengguna tetap nyaman membagikannya ke publik.

### F5: Monetisasi Paywall "Playbook" & Afiliasi
* **Produk Digital:** Akses ke kumpulan 20–30 studi kasus anonim terkurasi dari profil Top 10% (dikelompokkan berdasarkan rentang usia 20–24, 25–29, 30–35).
* **Pembayaran:** Integrasi payment gateway lokal (QRIS dinamis via Midtrans/Xendit/Mayar) dengan harga awal Rp 29.000 sekali bayar.
* **Pengiriman Akses:** Akses langsung terbuka di browser (disimpan via token/magic link opsional ke email pengguna agar bisa dibuka ulang).
* **Slot Afiliasi Kontekstual:** Muncul 1 kartu rekomendasi non-intrusif di bawah skor (misal: untuk skor di bawah persentil 50% tampilkan rekomendasi bootcamp/upskilling; untuk tabungan tinggi tampilkan afiliasi aplikasi investasi/RDN).

---

## 6. Arsitektur Teknis & Tech Stack

Stack ini dipilih untuk kecepatan rilis MVP (*time-to-market* 2 minggu), biaya operasional mendekati nol di tahap awal, serta performa tinggi saat lonjakan trafik viral.

| Layer | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js (App Router) + TypeScript | SSR/Edge rendering cepat, API Routes terintegrasi, SEO & OG metadata dinamis optimal. |
| **Styling & UI** | Tailwind CSS + Shadcn/UI | Pengembangan antarmuka responsif dan *clean* secara cepat. |
| **Database & Backend** | Supabase (PostgreSQL) | Mendukung fungsi SQL/RPC untuk `PERCENT_RANK()`, Row Level Security (RLS), dan skalabilitas instan. |
| **OG & Card Generator** | `@vercel/og` (Satori) | Merender kartu PNG siap share langsung di Edge tanpa beban *headless browser* (Puppeteer). |
| **Payment Gateway** | Midtrans / Xendit / Mayar | Dukungan penuh QRIS instan dengan *webhook* verifikasi otomatis. |
| **Rate Limiting & Cache** | Upstash Redis (opsional) / Next.js Cache | Mencegah spam submission dari IP yang sama dan meng-cache data baseline kota. |
| **Deployment & Analytics** | Vercel + PostHog | Zero-config deployment dan pelacakan funnel konversi dari landing hingga klik paywall. |

---

## 7. Skema Database (PostgreSQL / Supabase)

### 7.1 Tabel Utama

```sql
-- 1. Data Baseline Wilayah (UMR & parameter distribusi cold-start)
CREATE TABLE regional_baselines (
  city_code VARCHAR(10) PRIMARY KEY,
  city_name VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  umr_amount BIGINT NOT NULL,
  median_multiplier NUMERIC(4,2) DEFAULT 1.15, -- faktor koreksi median awal
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Entri Anonim Pengguna
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  age SMALLINT NOT NULL CHECK (age >= 18 AND age <= 60),
  city_code VARCHAR(10) REFERENCES regional_baselines(city_code),
  employment_status VARCHAR(30) NOT NULL, -- 'employee', 'freelance', 'business', 'student'
  industry VARCHAR(60) NOT NULL,
  role_title VARCHAR(80),
  monthly_income BIGINT NOT NULL CHECK (monthly_income >= 0),
  total_savings BIGINT NOT NULL CHECK (total_savings >= 0),
  income_source_note TEXT, -- catatan opsional untuk bahan playbook
  ip_hash VARCHAR(64) NOT NULL, -- SHA-256 IP + salt untuk anti-spam tanpa menyimpan IP asli
  is_outlier BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_submissions_segment ON submissions (age, city_code, is_approved, is_outlier);
CREATE INDEX idx_submissions_envy ON submissions (age, monthly_income DESC) WHERE is_approved = TRUE AND is_outlier = FALSE;

-- 3. Konten Terkurasi Playbook (Produk Paywall)
CREATE TABLE playbooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  age_min SMALLINT NOT NULL,
  age_max SMALLINT NOT NULL,
  industry_tag VARCHAR(60),
  teaser_summary TEXT NOT NULL, -- tampil gratis
  full_content_json JSONB NOT NULL, -- timeline karier, skill, side income (terkunci)
  price_idr INTEGER NOT NULL DEFAULT 29000,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Transaksi Pembelian Akses
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id VARCHAR(100) UNIQUE NOT NULL,
  session_token UUID REFERENCES submissions(session_token),
  buyer_email VARCHAR(255), -- opsional untuk kirim ulang akses
  playbook_id UUID REFERENCES playbooks(id),
  amount_idr INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'expired', 'failed'
  payment_method VARCHAR(30),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 7.2 Kebijakan Keamanan (Row Level Security)
* Tabel `submissions` **tidak boleh** dapat dibaca secara publik melalui `SELECT` langsung dari klien untuk mencegah *scraping* seluruh database.
* Seluruh pembacaan skor persentil dan feed *"Yang Lebih Muda"* dilakukan melalui **PostgreSQL RPC Function** (`get_user_benchmark(p_session_token UUID)`) atau Next.js Server Actions dengan `service_role` yang hanya mengembalikan agregat statistik dan daftar terbatas (maksimal 8 profil yang sudah disanitasi).

---

## 8. Kontrak API Utama

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/cities` | Mengambil daftar kota/kabupaten Indonesia (di-cache di Edge). |
| `POST` | `/api/submissions` | Memvalidasi payload, mengecek rate limit per `ip_hash`, menandai outlier, menyimpan data, dan mengembalikan `session_token`. |
| `GET` | `/api/results/[token]` | Menghitung dan mengembalikan persentil pendapatan, persentil tabungan, jumlah sampel, serta array profil "Yang Lebih Muda" (terpotong/terkunci). |
| `GET` | `/api/og/card?token=...&format=story` | Menghasilkan gambar PNG kartu persentil siap unduh (`format=story` atau `format=wide`). |
| `POST` | `/api/checkout` | Membuat transaksi QRIS ke payment gateway untuk `playbook_id` tertentu dan mengembalikan QR string / payment URL. |
| `POST` | `/api/webhooks/payment` | Menerima callback pembayaran, memverifikasi signature kriptografi, dan memperbarui status transaksi menjadi `paid`. |
| `GET` | `/api/playbooks/[slug]` | Mengecek kepemilikan transaksi `paid` berdasarkan `session_token` atau akses token email sebelum mengirim `full_content_json`. |

---

## 9. Kebutuhan Non-Fungsional (NFR), Privasi & Mitigasi Risiko

### 9.1 Privasi & Kepatuhan Data (UU PDP)
* **Zero PII by Default:** Tidak ada nama, nomor telepon, akun media sosial, atau nama perusahaan spesifik yang dikumpulkan pada form utama.
* **IP Hashing:** Alamat IP pengguna langsung di-hash dengan *daily rotating salt* sehingga hanya berfungsi untuk mencegah spam harian dan tidak dapat dilacak balik.
* **Transparansi:** Menyertakan disclaimer jelas bahwa angka adalah hasil agregasi anonim dan estimasi statistik, bukan nasihat keuangan profesional.

### 9.2 Mitigasi Data Palsu (Data Poisoning)
* **Limitasi Entri:** Maksimal 2 submission per `ip_hash` per 24 jam.
* **IQR / Cap Filtering:** Nilai ekstrem di atas persentil ke-99 sementara waktu ditampung di kolom `is_outlier = true` hingga terverifikasi pola kewajarannya atau mencapai kepadatan klaster yang cukup.
* **Honeypot Field:** Menambahkan *hidden input field* di form untuk menjebak bot otomatis.

### 9.3 Performa & Skalabilitas
* **Target LCP:** Kurang dari 1,5 detik pada jaringan 4G mobile.
* **Mobile-First Design:** Lebih dari 85% trafik dari X dan Instagram Story datang dari perangkat mobile; seluruh form dan kartu hasil harus optimal di layar 360px–430px.

---

## 10. Metrik Keberhasilan (KPI)

| Tahap Funnel | Metrik | Target Awal MVP |
| :--- | :--- | :--- |
| **Acquisition** | Visitor ke klik CTA "Cek Posisimu" | $\ge 45\%$ |
| **Activation** | Completion rate form 3 langkah (*Give-to-Get*) | $\ge 60\%$ |
| **Virality** | Persentase pengguna yang mengunduh/share Kartu Skor | $\ge 15\%$ |
| **Curiosity** | CTR klik pada profil blur "Yang Lebih Muda" | $\ge 30\%$ |
| **Monetization** | Conversion rate ke pembayaran QRIS Playbook | $1{,}5\% - 3\%$ |

---

## 11. Roadmap Eksekusi MVP (14 Hari)

### Minggu 1: Fondasi, Data & Core Loop
* **Hari 1–2:** Setup proyek Next.js + Tailwind + Supabase. Seeding data `regional_baselines` (daftar kota/kabupaten & UMR terbaru) serta 20–30 profil awal terkurasi untuk *cold start*.
* **Hari 3–4:** Bangun Landing Page dan Form Stepper 3 langkah dengan validasi Zod + mekanisme anti-spam.
* **Hari 5–6:** Implementasi PostgreSQL RPC untuk kalkulasi persentil hibrida dan query feed *"Yang Lebih Muda"*.
* **Hari 7:** Bangun halaman Hasil (`/hasil/[token]`) lengkap dengan visualisasi distribusi kurva sederhana dan kartu blur.

### Minggu 2: Viral Engine, Monetisasi & Peluncuran
* **Hari 8–9:** Implementasi generator Kartu Skor dinamis dengan `@vercel/og` (format 9:16 IG Story & 16:9 X) + tombol download & share.
* **Hari 10–11:** Kurasi 15–20 studi kasus *Playbook* perdana + integrasi checkout QRIS & webhook payment gateway.
* **Hari 12:** QA end-to-end di perangkat mobile (Safari iOS & Chrome Android), optimasi OG meta tags, dan pemasangan analytics funnel.
* **Hari 13–14:** Soft launch di X (thread data menarik seputar gaji usia 25 tahun di berbagai kota), grup komunitas karier, dan Reddit/forum lokal untuk memicu *viral loop* pertama.