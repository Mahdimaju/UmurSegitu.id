import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Privasi, Metodologi & Ketentuan | UmurSegitu.id",
  description:
    "Penjelasan kebijakan privasi Zero-PII, rumus persentil hibrida berbasis UMR, serta ketentuan penggunaan UmurSegitu.id.",
};

export default function PrivacyMethodologyPage() {
  return (
    <div className="min-h-dvh bg-canvas text-primary flex flex-col">
      <div className="w-full max-w-3xl mx-auto min-h-dvh flex flex-col sm:border-x sm:border-subtle">
        <header className="sticky top-0 z-30 h-12 px-4 sm:px-6 bg-canvas/95 border-b border-subtle flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 font-mono text-xs text-secondary hover:text-envy"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>BERANDA</span>
          </Link>
          <span className="font-mono text-xs font-bold text-primary">
            UMURSEGITU.ID
          </span>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 px-4 sm:px-8 py-10 space-y-10">
          <section className="border-b border-subtle pb-8">
            <p className="font-mono text-xs text-envy tracking-wider">
              TRANSPARANSI DATA & KEBIJAKAN PRIVASI
            </p>
            <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-primary">
              Privasi, Metodologi Persentil, dan Ketentuan Penggunaan
            </h1>
            <p className="mt-3 text-sm sm:text-base text-secondary leading-relaxed">
              UmurSegitu.id dibangun dengan prinsip minimasi data pribadi sesuai
              semangat UU Perlindungan Data Pribadi (UU PDP). Halaman ini
              menjelaskan apa yang kami simpan, cara skor dihitung, dan batas
              tanggung jawab data statistik.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-primary">
              1. Kebijakan Privasi (Zero-PII by Default)
            </h2>
            <ul className="space-y-2.5 text-sm text-secondary leading-relaxed list-disc pl-5">
              <li>
                Formulir utama tidak meminta nama, nomor telepon, alamat rumah,
                akun media sosial, atau nama perusahaan.
              </li>
              <li>
                Alamat IP tidak pernah disimpan dalam bentuk asli. Server hanya
                menyimpan hash SHA-256 dengan salt harian yang berotasi setiap
                24 jam untuk membatasi spam (maksimal 2 entri per hari per
                jaringan).
              </li>
              <li>
                Nominal rupiah yang kamu masukkan tidak pernah dicetak pada
                kartu skor PNG untuk Instagram Story atau X.
              </li>
              <li>
                Email pembeli Playbook bersifat opsional dan hanya dipakai untuk
                pengiriman ulang akses konten digital.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-primary">
              2. Rumus Persentil Hibrida (Solusi Cold-Start)
            </h2>
            <p className="text-sm text-secondary leading-relaxed">
              Agar skor persentil tetap masuk akal saat sampel sebuah kota masih
              sedikit, sistem menggabungkan kurva distribusi log-normal berbasis
              UMR/UMK resmi daerah dengan data anonim responden:
            </p>
            <div className="border border-strong bg-surface rounded-[2px] p-4 font-mono text-xs text-primary space-y-1.5">
              <p className="text-envy font-bold">
                P_final = (1 - w) * P_baseline + w * P_crowd
              </p>
              <p>w = min(1, N / 50)</p>
              <p className="text-secondary">
                N adalah jumlah sampel valid (non-outlier) pada kota yang sama
                dan rentang usia sekitar +-3 tahun. Entri di atas Rp 150
                jt/bulan ditandai terpisah sebagai outlier.
              </p>
            </div>
          </section>

          <section id="peta-skill" className="space-y-3 scroll-mt-16">
            <h2 className="text-xl font-bold text-primary">
              3. Catatan Peta Skill & Pasar Kerja
            </h2>
            <p className="text-sm text-secondary leading-relaxed">
              Dari kurasi profil anonim kelompok atas usia 20 sampai 34 tahun,
              lompatan penghasilan paling konsisten muncul pada kombinasi
              keahlian yang dekat dengan pendapatan langsung (engineering
              produk, analitik risiko/data, paid acquisition berbasis ROAS,
              desain sistem B2B, atau penguasaan rantai pasok bisnis) ditambah
              akses ke klien regional/remote.
            </p>
          </section>

          <section id="alokasi-aset" className="space-y-3 scroll-mt-16">
            <h2 className="text-xl font-bold text-primary">
              4. Catatan Alokasi Kas Likuid
            </h2>
            <p className="text-sm text-secondary leading-relaxed">
              Untuk responden dengan rasio tabungan di atas median, langkah
              praktis yang umum dipakai adalah memisahkan dana darurat 6 bulan
              pengeluaran di instrumen likuid berisiko rendah (seperti reksa
              dana pasar uang atau SBN ritel dari penyedia berizin OJK) sebelum
              mengalokasikan sisa modal ke aset bertumbuh jangka panjang.
            </p>
          </section>

          <section className="space-y-3 border-t border-subtle pt-8">
            <h2 className="text-xl font-bold text-primary">
              5. Ketentuan & Penafian
            </h2>
            <p className="text-sm text-secondary leading-relaxed">
              Seluruh angka persentil, histogram, dan studi kasus anonim di
              UmurSegitu.id merupakan estimasi statistik untuk tujuan informasi
              dan refleksi karier. Konten ini bukan nasihat keuangan, hukum,
              atau investasi profesional.
            </p>
            <div className="pt-4">
              <Link
                href="/cek"
                className="inline-flex items-center justify-center min-h-[48px] px-6 bg-envy text-canvas border border-envy rounded-[4px] font-mono text-xs font-bold hover:bg-envy-active"
              >
                CEK POSISIMU SEKARANG →
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
