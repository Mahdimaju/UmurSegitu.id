"use client";

import Link from "next/link";
import { useState } from "react";
import { LockIcon, PauseIcon, PlayIcon } from "./Icons";
import { ParallaxLayer, ScrollProgressRail, ScrollScrubBars } from "./ParallaxLayer";
import { formatCompactIdr, formatRupiah } from "@/lib/format";
import type { RegionalBaseline, TickerPreview } from "@/lib/types";

interface LandingClientProps {
  totalRecords: number;
  userSubmissionCount: number;
  tickerItems: TickerPreview[];
  featuredCities: RegionalBaseline[];
  existingToken: string | null;
}

const DEMO_HISTOGRAM = [
  { label: "2jt", heightPct: 26 },
  { label: "4jt", heightPct: 68 },
  { label: "6jt", heightPct: 96 },
  { label: "8jt", heightPct: 100 },
  { label: "11jt", heightPct: 82 },
  { label: "14jt", heightPct: 64 },
  { label: "18jt", heightPct: 48, highlight: true },
  { label: "22jt", heightPct: 35 },
  { label: "28jt", heightPct: 26 },
  { label: "35jt", heightPct: 20 },
  { label: "45jt", heightPct: 15 },
  { label: "60jt+", heightPct: 12 },
];

const PREVIEW_ENVY_CARDS = [
  {
    id: "prev-1",
    age: 23,
    city: "Bandung",
    ratio: "3.1x",
    income: 26_000_000,
    meta: "Tech / SaaS • Remote Employee",
    blurredHint: "Software house lokal Rp 5,5 jt lalu contractor remote Australia Rp 26 jt/bln.",
  },
  {
    id: "prev-2",
    age: 22,
    city: "Surabaya",
    ratio: "4.0x",
    income: 34_000_000,
    meta: "E-Commerce • Pengusaha",
    blurredHint: "Fokus 4 SKU repeat order tinggi + operasi TikTok Live 3 shift harian.",
  },
];

export function LandingClient({
  totalRecords,
  userSubmissionCount,
  tickerItems,
  featuredCities,
  existingToken,
}: LandingClientProps) {
  const [tickerPaused, setTickerPaused] = useState(false);

  const counterLabel =
    userSubmissionCount > 0
      ? `${totalRecords} DATA ANONIM`
      : `${totalRecords} PROFIL AWAL`;

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-primary">
      {/* Sticky Top Bar (48px) + 2px Scroll Progress Rail */}
      <header className="sticky top-0 z-40 bg-canvas/95 border-b border-subtle">
        <div className="max-w-5xl mx-auto h-12 px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="font-mono text-xs sm:text-sm font-bold tracking-wider text-primary hover:text-envy transition-colors py-2"
          >
            UMURSEGITU.ID
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <div
              className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-secondary"
              title="Jumlah profil terkurasi dan entri anonim aktif di basis data"
            >
              <span
                aria-hidden="true"
                className="inline-block w-2 h-2 rounded-[1px] bg-envy"
              />
              <span>{counterLabel}</span>
            </div>
            <Link
              href={existingToken ? `/hasil/${existingToken}` : "/cek"}
              className="hidden sm:inline-flex items-center justify-center min-h-[36px] px-3 border border-control rounded-[4px] font-mono text-xs font-bold text-primary hover:border-envy hover:text-envy transition-colors"
            >
              {existingToken ? "HASIL SAYA" : "CEK SKOR"}
            </Link>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* CHAPTER 1: HERO WITH PARALLAX TYPOGRAPHIC DEPTH & SPECIMEN CARD */}
        <section className="relative overflow-hidden border-b border-subtle">
          {/* Layer 0: Parallax editorial watermark indices (pure typographic texture, no glow/blobs) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 overflow-hidden"
          >
            <ParallaxLayer
              speed={0.22}
              maxOffset={56}
              className="max-w-5xl mx-auto h-full relative"
            >
              <span className="font-mono font-bold text-[120px] sm:text-[180px] leading-none tracking-tighter text-elevated absolute -top-4 -right-6 opacity-90">
                P90
              </span>
              <span className="font-mono font-bold text-[88px] sm:text-[136px] leading-none tracking-tighter text-elevated absolute bottom-2 left-2 opacity-70">
                UMR
              </span>
            </ParallaxLayer>
          </div>

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 border-x border-subtle/0 lg:border-subtle py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Focal Column */}
              <div className="lg:col-span-7 flex flex-col items-start">
                <p className="font-mono text-[11px] sm:text-xs font-medium tracking-[0.08em] text-secondary mb-4">
                  [ KOMPARASI ANONIM • TANPA LOGIN ]
                </p>

                <h1 className="text-[32px] sm:text-[44px] lg:text-[52px] font-extrabold tracking-[-0.03em] leading-[1.08] text-primary max-w-[18ch]">
                  Di umur segini, kamu di atas atau tertinggal?
                </h1>

                <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-secondary max-w-[52ch]">
                  Masukkan penghasilan dan tabungan aslimu secara anonim. Lihat
                  skor persentilmu dibanding orang seumuran di kotamu, lalu
                  intip profil mereka yang lebih muda dengan penghasilan 2x
                  sampai 5x lipat.
                </p>

                <div className="mt-8 w-full sm:w-auto flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/cek"
                    className="inline-flex items-center justify-center min-h-[52px] px-7 bg-envy text-canvas border border-envy rounded-[4px] font-mono text-sm font-bold tracking-wide hover:bg-envy-active active:translate-y-[1px] transition-colors"
                  >
                    CEK POSISIMU SEKARANG →
                  </Link>

                  {existingToken && (
                    <Link
                      href={`/hasil/${existingToken}`}
                      className="inline-flex items-center justify-center min-h-[52px] px-5 bg-surface text-primary border border-control rounded-[4px] font-mono text-xs font-bold tracking-wide hover:border-envy hover:text-envy transition-colors"
                    >
                      BUKA HASIL TERAKHIRMU
                    </Link>
                  )}
                </div>

                <p className="mt-4 font-mono text-xs text-muted">
                  100% Anonim • Tanpa Nama atau Email • Selesai dalam 30 detik
                </p>
              </div>

              {/* Right Counter-Depth Parallax Specimen Card (real product artifact preview) */}
              <div className="lg:col-span-5">
                <ParallaxLayer speed={-0.14} maxOffset={36}>
                  <aside
                    aria-label="Contoh kartu hasil skor persentil"
                    className="border border-strong bg-surface rounded-[2px] p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between border-b border-subtle pb-3 font-mono text-[11px] text-secondary">
                      <span>CONTOH OUTPUT</span>
                      <span>USIA 25 • BANDUNG</span>
                    </div>

                    <div className="py-5 border-b border-dashed border-strong">
                      <p className="font-mono text-[11px] tracking-wider text-muted">
                        POSISI PENGHASILAN
                      </p>
                      <p className="mt-1 font-mono text-[44px] sm:text-[52px] font-bold leading-none tracking-[-0.03em] text-envy">
                        TOP 26%
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-primary">
                        Lebih tinggi dari 74% orang berusia 25 tahun di Bandung.
                        Aman untuk pamer tipis tanpa menyebut nominal.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 border-b border-subtle">
                      <div className="py-3 pr-3 border-r border-subtle">
                        <p className="font-mono text-[11px] text-muted">
                          PERSENTIL GAJI
                        </p>
                        <p className="font-mono text-lg font-bold text-envy mt-0.5">
                          74th
                        </p>
                      </div>
                      <div className="py-3 pl-4">
                        <p className="font-mono text-[11px] text-muted">
                          PERSENTIL TABUNGAN
                        </p>
                        <p className="font-mono text-lg font-bold text-primary mt-0.5">
                          61st
                        </p>
                      </div>
                    </div>

                    <p className="pt-3 font-mono text-[11px] text-muted">
                      Nominal rupiah tidak pernah dicetak pada kartu bagikan.
                    </p>
                  </aside>
                </ParallaxLayer>
              </div>
            </div>
          </div>
        </section>

        {/* LIVE TICKER / SANITIZED PREVIEW STRIP WITH MANDATORY PAUSE CONTROL (R-39) */}
        <section
          aria-label="Cuplikan profil anonim"
          className="border-b border-subtle bg-surface"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 border-b border-subtle">
            <p className="font-mono text-[11px] tracking-wider text-secondary">
              CUPLIKAN DATA ANONIM TERKURASI & ENTRI TERBARU
            </p>
            <button
              type="button"
              onClick={() => setTickerPaused((prev) => !prev)}
              aria-pressed={tickerPaused}
              aria-label={tickerPaused ? "Lanjutkan ticker data" : "Jeda ticker data"}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 -my-2 font-mono text-[11px] font-bold text-primary hover:text-envy transition-colors"
            >
              {tickerPaused ? (
                <>
                  <PlayIcon className="w-3.5 h-3.5" />
                  <span>LANJUT</span>
                </>
              ) : (
                <>
                  <PauseIcon className="w-3.5 h-3.5" />
                  <span>JEDA</span>
                </>
              )}
            </button>
          </div>

          <div className="overflow-x-auto sm:overflow-hidden py-3">
            <div
              className={`ticker-track gap-3 px-4 ${tickerPaused ? "ticker-paused" : ""}`}
            >
              {[...tickerItems, ...tickerItems].map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  aria-hidden={idx >= tickerItems.length}
                  className="shrink-0 border border-subtle bg-canvas px-3.5 py-2 rounded-[2px] font-mono text-xs text-primary whitespace-nowrap"
                >
                  <span className="text-secondary">{item.age} THN</span>
                  <span className="text-muted mx-2">•</span>
                  <span>{item.cityName.toUpperCase()}</span>
                  <span className="text-muted mx-2">•</span>
                  <span className="text-secondary">{item.industry.toUpperCase()}</span>
                  <span className="text-muted mx-2">•</span>
                  <span className="font-bold text-envy">
                    {formatCompactIdr(item.monthlyIncome).toUpperCase()}/BLN
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 2: ASYMMETRIC STICKY + PARALLAX REALITY BENCHMARK */}
        <section className="border-b border-subtle">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:border-x lg:border-subtle py-14 sm:py-20">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
              <div className="md:col-span-5 md:sticky md:top-24">
                <p className="font-mono text-xs tracking-wider text-alert mb-3">
                  01 / DISTORSI LINIMASA VS REALITA KOTA
                </p>
                <h2 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15] text-primary">
                  Media sosial menampilkan puncak kurva seolah itu rata-rata.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-secondary">
                  Di Jakarta, Bandung, Surabaya, dan Yogyakarta, titik median
                  penghasilan usia 25 tahun jauh berbeda dari potongan gaya hidup
                  di media sosial. Di bawah ini angka patokan UMR resmi yang kami
                  pakai sebagai dasar kurva cold-start.
                </p>
                <div className="mt-6 pt-5 border-t border-subtle font-mono text-xs text-muted">
                  Sumber baseline: penetapan UMR/UMK daerah + koreksi distribusi
                  log-normal usia kerja.
                </div>
              </div>

              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {featuredCities.map((city, idx) => {
                  const estMedian25 = Math.round(city.umrAmount * city.medianMultiplier);
                  const estTop10 = Math.round(estMedian25 * 2.52);
                  return (
                    <ParallaxLayer
                      key={city.cityCode}
                      speed={idx % 2 === 0 ? -0.07 : 0.07}
                      maxOffset={22}
                    >
                      <article className="h-full border border-subtle bg-surface rounded-[2px] p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                            <span>{city.province.toUpperCase()}</span>
                            <span>{city.cityCode}</span>
                          </div>
                          <h3 className="mt-1.5 text-lg font-bold text-primary">
                            {city.cityName}
                          </h3>
                        </div>

                        <dl className="mt-5 space-y-2.5 pt-4 border-t border-subtle font-mono text-xs">
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-secondary">Patokan UMR</dt>
                            <dd className="text-primary font-medium">
                              {formatRupiah(city.umrAmount)}
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-secondary">Est. Median Usia 25</dt>
                            <dd className="text-primary font-bold">
                              {formatCompactIdr(estMedian25)}/bln
                            </dd>
                          </div>
                          <div className="flex items-baseline justify-between gap-2">
                            <dt className="text-secondary">Ambang Top 10%</dt>
                            <dd className="text-envy font-bold">
                              {formatCompactIdr(estTop10)}+/bln
                            </dd>
                          </div>
                        </dl>
                      </article>
                    </ParallaxLayer>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 3: SCROLL-SCRUBBED HYBRID CURVE & INTEGRITY */}
        <section className="border-b border-subtle bg-surface/60">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:border-x lg:border-subtle py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <div className="border border-strong bg-canvas rounded-[2px] p-5 sm:p-6">
                  <div className="flex items-center justify-between font-mono text-[11px] text-secondary mb-2">
                    <span>SIMULASI KURVA DISTRIBUSI</span>
                    <span>12 RENTANG</span>
                  </div>

                  <ScrollScrubBars bars={DEMO_HISTOGRAM} />

                  <div className="mt-3 flex justify-between font-mono text-[11px] text-muted">
                    <span>Bawah UMR</span>
                    <span>Median Lokal</span>
                    <span>Top 10%</span>
                  </div>

                  <div className="mt-5 pt-4 border-t border-subtle font-mono text-xs text-secondary space-y-1">
                    <p className="text-primary font-bold">
                      P_final = (1 - w) · P_baseline + w · P_crowd
                    </p>
                    <p>
                      Bobot w = min(1, N / 50). Saat sampel kota masih sedikit,
                      skor tidak meleset karena berjangkar pada kurva UMR lokal.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2">
                <p className="font-mono text-xs tracking-wider text-envy mb-3">
                  02 / GIVE-TO-GET & ANTI DATA PALSU
                </p>
                <h2 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15] text-primary">
                  Sumbang satu data jujur, buka peta persentil kotamu.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-secondary">
                  Supaya data tidak dirusak angka iseng, sistem menerapkan tiga
                  pagar otomatis di server sebelum skor dihitung.
                </p>

                <ul className="mt-6 divide-y divide-subtle border-y border-subtle text-sm">
                  <li className="py-3.5 flex gap-3">
                    <span className="font-mono text-xs text-envy shrink-0 pt-0.5">
                      01
                    </span>
                    <span className="text-secondary">
                      <strong className="text-primary font-semibold">
                        Filter outlier otomatis:
                      </strong>{" "}
                      penghasilan di atas Rp 150 jt/bulan ditandai terpisah agar
                      tidak menggeser kurva persentil mayoritas.
                    </span>
                  </li>
                  <li className="py-3.5 flex gap-3">
                    <span className="font-mono text-xs text-envy shrink-0 pt-0.5">
                      02
                    </span>
                    <span className="text-secondary">
                      <strong className="text-primary font-semibold">
                        Batas 2 entri per 24 jam:
                      </strong>{" "}
                      alamat IP langsung di-hash dengan salt harian (SHA-256)
                      tanpa menyimpan alamat IP asli.
                    </span>
                  </li>
                  <li className="py-3.5 flex gap-3">
                    <span className="font-mono text-xs text-envy shrink-0 pt-0.5">
                      03
                    </span>
                    <span className="text-secondary">
                      <strong className="text-primary font-semibold">
                        Tanpa identitas pribadi:
                      </strong>{" "}
                      tidak ada kolom nama, email wajib, nomor HP, atau nama
                      kantor pada formulir utama.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 4: STAGGERED PARALLAX PREVIEW OF "YANG LEBIH MUDA" */}
        <section className="border-b border-subtle">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:border-x lg:border-subtle py-14 sm:py-20">
            <div className="max-w-xl">
              <p className="font-mono text-xs tracking-wider text-amber mb-3">
                03 / FEED YANG LEBIH MUDA
              </p>
              <h2 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15] text-primary">
                Setelah skor muncul, lihat siapa yang lebih muda tapi gajinya
                berkali lipat.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-secondary">
                Pratinjau kartu anonim yang tampil setelah kamu menyelesaikan
                form 3 langkah. Jalur karier, skill, dan side income lengkap
                tersedia di Playbook Top 10%.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {PREVIEW_ENVY_CARDS.map((card, idx) => (
                <ParallaxLayer
                  key={card.id}
                  speed={idx === 0 ? -0.08 : 0.08}
                  maxOffset={24}
                  className={idx === 1 ? "md:mt-8" : ""}
                >
                  <article className="border border-subtle bg-surface rounded-[2px] overflow-hidden">
                    <div className="p-5 border-b border-subtle">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-secondary">
                          USIA {card.age} THN • {card.city.toUpperCase()}
                        </span>
                        <span className="px-2 py-0.5 rounded-[2px] bg-envy text-canvas font-mono text-[11px] font-bold">
                          {card.ratio} LEBIH TINGGI
                        </span>
                      </div>
                      <p className="mt-3 font-mono text-2xl font-bold text-primary">
                        {formatRupiah(card.income)}{" "}
                        <span className="text-sm font-normal text-secondary">
                          / bln
                        </span>
                      </p>
                      <p className="mt-1.5 font-mono text-xs text-secondary">
                        {card.meta}
                      </p>
                    </div>

                    <div className="p-5 bg-canvas/60 relative">
                      <p className="font-mono text-[11px] tracking-wider text-amber mb-2">
                        JALUR KARIER, SKILL & SIDE INCOME
                      </p>
                      <p
                        aria-hidden="true"
                        className="text-sm text-secondary blur-[6px] select-none"
                      >
                        {card.blurredHint}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                          <LockIcon className="w-4 h-4 text-amber" />
                          <span>Terkunci sebelum cek skor</span>
                        </span>
                        <Link
                          href="/cek"
                          className="inline-flex items-center min-h-[44px] px-3 font-mono text-xs font-bold text-envy hover:underline"
                        >
                          CEK SKOR DULU
                        </Link>
                      </div>
                    </div>
                  </article>
                </ParallaxLayer>
              ))}
            </div>
          </div>
        </section>

        {/* CLOSING CTA BLOCK */}
        <section>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:border-x lg:border-subtle py-14 sm:py-20">
            <div className="border border-strong bg-surface rounded-[2px] p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="font-mono text-xs text-muted">
                  WAKTU PENGISIAN: ~30 DETIK
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-primary">
                  Siap lihat angka realitamu hari ini?
                </h2>
              </div>
              <Link
                href="/cek"
                className="inline-flex items-center justify-center min-h-[52px] px-7 bg-envy text-canvas border border-envy rounded-[4px] font-mono text-sm font-bold tracking-wide hover:bg-envy-active active:translate-y-[1px] transition-colors shrink-0"
              >
                CEK POSISIMU SEKARANG →
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* MINIMAL HONEST FOOTER (zero dead links, zero 4-column template) */}
      <footer className="border-t border-subtle bg-canvas">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-bold text-primary">
              UMURSEGITU.ID
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Angka persentil adalah hasil agregasi anonim dan estimasi statistik
              berbasis UMR daerah, bukan nasihat keuangan atau pajak profesional.
            </p>
          </div>
          <nav
            aria-label="Navigasi kaki halaman"
            className="flex items-center gap-4 font-mono text-xs"
          >
            <Link
              href="/cek"
              className="min-h-[44px] inline-flex items-center text-secondary hover:text-envy transition-colors"
            >
              Mulai Cek
            </Link>
            <Link
              href="/privasi"
              className="min-h-[44px] inline-flex items-center text-secondary hover:text-envy transition-colors"
            >
              Privasi & Metodologi
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
