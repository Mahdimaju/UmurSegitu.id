"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { DownloadIcon, LockIcon, ShareIcon, UnlockIcon } from "./Icons";
import { ParallaxLayer, ScrollProgressRail } from "./ParallaxLayer";
import { PaywallModal } from "./PaywallModal";
import { formatCompactIdr, formatRupiah } from "@/lib/format";
import { EMPLOYMENT_LABELS } from "@/lib/seed-data";
import type { BenchmarkResult } from "@/lib/types";

interface ResultClientProps {
  initialResult: BenchmarkResult;
}

function formatOrdinalEn(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st`;
  if (mod10 === 2) return `${n}nd`;
  if (mod10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function ResultClient({ initialResult }: ResultClientProps) {
  const [result, setResult] = useState<BenchmarkResult>(initialResult);
  const [hideCity, setHideCity] = useState<boolean>(false);
  const [downloadingFormat, setDownloadingFormat] = useState<
    "story" | "wide" | null
  >(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [paywallOpen, setPaywallOpen] = useState<boolean>(false);
  const [shakingCardId, setShakingCardId] = useState<string | null>(null);

  const isUnlocked = result.unlockedPlaybookSlugs.length > 0;
  const scoreAccentClass = result.isAboveMedian ? "text-envy" : "text-alert";
  const scoreBarBgClass = result.isAboveMedian ? "bg-envy" : "bg-alert";

  const refreshResult = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/results/${encodeURIComponent(result.sessionToken)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const fresh = (await res.json()) as BenchmarkResult;
        setResult(fresh);
      }
    } catch {
      // Keep current view if background refresh fails
    }
  }, [result.sessionToken]);

  async function downloadCard(format: "story" | "wide") {
    setDownloadingFormat(format);
    setShareFeedback(null);
    const url = `/api/og/card?token=${encodeURIComponent(
      result.sessionToken
    )}&format=${format}&hideCity=${hideCity ? "1" : "0"}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Gagal merender kartu PNG.");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `umursegitu-${format}-${result.age}thn.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
      setShareFeedback(
        format === "story"
          ? "Kartu IG Story (1080x1920 PNG) berhasil diunduh."
          : "Kartu X (1200x675 PNG) berhasil diunduh."
      );
    } catch {
      setShareFeedback("Gagal mengunduh kartu gambar. Silakan coba lagi.");
    } finally {
      setDownloadingFormat(null);
    }
  }

  async function handleShareX() {
    await downloadCard("wide");
    const loc = hideCity ? "Indonesia" : result.cityName;
    const text = `Umur ${result.age} di ${loc}: skor penghasilanku ${result.headlineBadge}. ${result.satiricalCopy} Cek punyamu secara anonim di umursegitu.id`;
    try {
      await navigator.clipboard.writeText(text);
      setShareFeedback(
        "Kartu 16:9 terunduh dan teks ringkas disalin. Tempel langsung di X."
      );
    } catch {
      setShareFeedback("Kartu 16:9 terunduh. Siap dibagikan ke X.");
    }
  }

  function handleLockedCardTap(cardId: string) {
    setShakingCardId(cardId);
    window.setTimeout(() => {
      setShakingCardId(null);
      setPaywallOpen(true);
    }, 180);
  }

  const cardCityLabel = hideCity
    ? `USIA ${result.age} THN • INDONESIA`
    : `USIA ${result.age} THN • ${result.cityName.toUpperCase()}`;

  return (
    <div className="min-h-dvh bg-canvas text-primary flex flex-col">
      <div className="w-full max-w-[520px] mx-auto min-h-dvh flex flex-col sm:border-x sm:border-subtle bg-canvas">
        {/* Compact Sticky Top Bar + Scroll Progress Rail */}
        <header className="sticky top-0 z-30 bg-canvas/95 border-b border-subtle">
          <div className="h-12 px-4 flex items-center justify-between gap-2">
            <Link
              href="/"
              className="font-mono text-xs font-bold tracking-wider text-primary hover:text-envy py-2"
            >
              UMURSEGITU.ID
            </Link>
            <Link
              href="/cek"
              className="min-h-[44px] inline-flex items-center px-2 font-mono text-xs text-secondary hover:text-envy transition-colors"
            >
              CEK ULANG
            </Link>
          </div>
          <ScrollProgressRail />
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 divide-y divide-subtle">
          {/* BLOK 1: SCORECARD UTAMA */}
          <section className="px-4 py-7 relative overflow-hidden">
            {/* Subtle background parallax percentile echo */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute -top-2 right-2 opacity-60"
            >
              <ParallaxLayer speed={0.18} maxOffset={34}>
                <span className="font-mono font-bold text-[88px] leading-none tracking-tighter text-elevated">
                  P{result.incomePercentile}
                </span>
              </ParallaxLayer>
            </div>

            <div className="relative">
              <p className="font-mono text-xs tracking-wider text-secondary">
                HASIL KOMPARASI • USIA {result.age} •{" "}
                {result.cityName.toUpperCase()}
              </p>

              <h1
                className={`mt-2 font-mono text-[44px] sm:text-[56px] font-extrabold leading-[1.02] tracking-[-0.03em] ${scoreAccentClass}`}
              >
                {result.headlineBadge}
              </h1>

              <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-primary">
                {result.realitySentence}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-secondary">
                {result.satiricalCopy}
              </p>

              {result.isOutlier && (
                <div className="mt-4 border border-amber bg-surface rounded-[2px] px-3.5 py-2.5 font-mono text-xs text-amber">
                  Entri penghasilanmu di atas Rp 150 jt/bln, sehingga ditandai
                  sebagai outlier untuk menjaga stabilitas kurva publik.
                </div>
              )}

              {/* 12-Bar Terminal Distribution Histogram */}
              <div className="mt-6 border border-subtle bg-surface rounded-[2px] p-4">
                <div className="flex items-center justify-between font-mono text-[11px] text-secondary mb-2">
                  <span>KURVA DISTRIBUSI USIA {result.age}</span>
                  <span>{result.cityName.toUpperCase()}</span>
                </div>

                <div
                  role="img"
                  aria-label={`Histogram distribusi penghasilan 12 kolom. Posisi kamu berada pada persentil ke-${result.incomePercentile}.`}
                  className="flex items-end gap-1.5 h-32 pt-7 border-b border-control pb-2"
                >
                  {result.histogram.map((bar) => (
                    <div
                      key={bar.index}
                      className="flex-1 h-full flex flex-col justify-end items-center relative"
                    >
                      {bar.isUserBucket && (
                        <span
                          className={`absolute -top-6 whitespace-nowrap font-mono text-[10px] font-bold ${scoreAccentClass}`}
                        >
                          KAMU DI SINI
                        </span>
                      )}
                      <div
                        style={{ height: `${bar.density}%` }}
                        className={`w-full rounded-[1px] ${
                          bar.isUserBucket
                            ? scoreBarBgClass
                            : "bg-elevated border-t border-control"
                        }`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex justify-between font-mono text-[10px] text-muted">
                  <span>{result.histogram[0]?.label}</span>
                  <span>Median Lokal</span>
                  <span>{result.histogram[11]?.label}+</span>
                </div>
              </div>

              {/* Dual Metric Strip (Design §3.3) */}
              <div className="mt-4 grid grid-cols-2 border border-subtle bg-surface rounded-[2px]">
                <div className="p-4 border-r border-subtle">
                  <p className="font-mono text-[11px] text-secondary">
                    PERSENTIL PENGHASILAN
                  </p>
                  <p className={`mt-1 font-mono text-2xl font-bold ${scoreAccentClass}`}>
                    {formatOrdinalEn(result.incomePercentile)}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {formatCompactIdr(result.monthlyIncome)}/bln
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-mono text-[11px] text-secondary">
                    PERSENTIL TABUNGAN
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-primary">
                    {formatOrdinalEn(result.savingsPercentile)}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {formatCompactIdr(result.totalSavings)} likuid
                  </p>
                </div>
              </div>

              {/* Hybrid model transparency */}
              <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
                Model hibrida: {result.sampleCount} sampel segmen (bobot{" "}
                {Math.round(result.crowdWeight * 100)}%) digabung dengan kurva
                baseline UMR {result.cityName} ({formatRupiah(result.umrAmount)}
                ).
              </p>
            </div>
          </section>

          {/* BLOK 2: AKSI VIRAL (SHARE CARD GENERATOR) */}
          <section className="px-4 py-7 bg-surface/40">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-primary">
              Bagikan kartu skor tanpa buka nominal
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Nominal rupiahmu disembunyikan otomatis. Hanya persentil, usia,
              dan kalimat realita yang dicetak di gambar.
            </p>

            {/* Live miniature card preview */}
            <ParallaxLayer speed={-0.06} maxOffset={18}>
              <div className="mt-4 border border-strong bg-canvas rounded-[2px] p-4">
                <div className="flex items-center justify-between font-mono text-[10px] text-muted pb-2 border-b border-subtle">
                  <span>UMURSEGITU.ID // DATA ANONIM</span>
                  <span>{cardCityLabel}</span>
                </div>
                <div className="py-4 border-b border-dashed border-strong flex items-baseline justify-between gap-3">
                  <span
                    className={`font-mono text-3xl font-extrabold tracking-tight ${scoreAccentClass}`}
                  >
                    {result.headlineBadge}
                  </span>
                  <span className="font-mono text-xs text-secondary">
                    Gaji P{result.incomePercentile} • Tabungan P
                    {result.savingsPercentile}
                  </span>
                </div>
                <p className="pt-3 text-xs leading-relaxed text-secondary">
                  {result.satiricalCopy}
                </p>
              </div>
            </ParallaxLayer>

            {/* Privacy toggle */}
            <label className="mt-4 inline-flex items-center gap-3 min-h-[44px] text-sm text-primary select-none">
              <input
                type="checkbox"
                checked={hideCity}
                onChange={(e) => setHideCity(e.target.checked)}
                className="w-5 h-5 accent-[#D9F99D] rounded-[2px]"
              />
              <span>Sembunyikan nama kota pada kartu gambar</span>
            </label>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={downloadingFormat !== null}
                onClick={() => void downloadCard("story")}
                className="min-h-[48px] px-4 bg-envy text-canvas border border-envy rounded-[4px] font-mono text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-envy-active active:translate-y-[1px] disabled:opacity-50 transition-colors"
              >
                <DownloadIcon className="w-4 h-4 shrink-0" />
                <span>
                  {downloadingFormat === "story"
                    ? "MERENDER PNG..."
                    : "UNDUH IG STORY (9:16)"}
                </span>
              </button>

              <button
                type="button"
                disabled={downloadingFormat !== null}
                onClick={() => void handleShareX()}
                className="min-h-[48px] px-4 bg-surface text-primary border border-control rounded-[4px] font-mono text-xs font-bold inline-flex items-center justify-center gap-2 hover:border-envy hover:text-envy active:translate-y-[1px] disabled:opacity-50 transition-colors"
              >
                <ShareIcon className="w-4 h-4 shrink-0" />
                <span>
                  {downloadingFormat === "wide"
                    ? "MERENDER PNG..."
                    : "BAGIKAN KE X (16:9)"}
                </span>
              </button>
            </div>

            {shareFeedback && (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 font-mono text-xs text-envy"
              >
                {shareFeedback}
              </p>
            )}
          </section>

          {/* BLOK 3: FEED "YANG LEBIH MUDA" (ENVY ENGINE) */}
          <section className="px-4 py-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-[-0.02em] text-primary">
                  Mereka lebih muda darimu
                </h2>
                <p className="mt-1 text-sm text-secondary">
                  Profil anonim dengan usia sama atau lebih muda dari{" "}
                  {result.age} tahun dan penghasilan 1,8x sampai 6x lipat.
                </p>
              </div>
              {isUnlocked && (
                <button
                  type="button"
                  onClick={() => setPaywallOpen(true)}
                  className="shrink-0 min-h-[44px] px-3 border border-envy bg-surface rounded-[4px] font-mono text-[11px] font-bold text-envy hover:bg-elevated"
                >
                  BUKA PLAYBOOK
                </button>
              )}
            </div>

            {result.envyFeed.length === 0 ? (
              /* Honest Empty State (R-27) */
              <div className="mt-5 border border-subtle bg-surface rounded-[2px] p-5">
                <p className="font-mono text-xs font-bold text-envy">
                  BELUM ADA PROFIL LEBIH MUDA DI ATAS RENTANGMU
                </p>
                <p className="mt-2 text-sm text-secondary leading-relaxed">
                  Pada usia {result.age} tahun dengan penghasilan{" "}
                  {formatRupiah(result.monthlyIncome)}/bln, kamu sudah berada di
                  ujung atas rentang data saat ini sehingga tidak ada profil
                  lebih muda berpenghasilan 1,8x sampai 6x lipat darimu.
                </p>
                <button
                  type="button"
                  onClick={() => setPaywallOpen(true)}
                  className="mt-4 min-h-[44px] px-4 border border-control rounded-[4px] bg-canvas font-mono text-xs font-bold text-primary hover:border-envy hover:text-envy"
                >
                  {isUnlocked
                    ? "BACA PLAYBOOK TOP 10%"
                    : "INTIP PLAYBOOK TOP 10% (RP 29.000)"}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {result.envyFeed.map((profile, idx) => {
                  const isShaking = shakingCardId === profile.id;
                  return (
                    <ParallaxLayer
                      key={profile.id}
                      speed={idx % 2 === 0 ? -0.04 : 0.04}
                      maxOffset={14}
                    >
                      <article
                        className={`border rounded-[2px] bg-surface overflow-hidden transition-colors ${
                          isShaking
                            ? "border-amber animate-lock-shake"
                            : "border-subtle"
                        }`}
                      >
                        {/* Open Top Half */}
                        <div className="p-4 border-b border-subtle">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs text-secondary">
                              USIA {profile.age} THN •{" "}
                              {profile.cityName.toUpperCase()}
                            </span>
                            <span className="px-2 py-0.5 rounded-[2px] bg-envy text-canvas font-mono text-[11px] font-bold">
                              {profile.ratioToUser}x LEBIH TINGGI
                            </span>
                          </div>
                          <p className="mt-2.5 font-mono text-2xl font-bold text-primary">
                            {formatRupiah(profile.monthlyIncome)}{" "}
                            <span className="text-sm font-normal text-secondary">
                              / bln
                            </span>
                          </p>
                          <p className="mt-1 font-mono text-xs text-secondary">
                            Industri: {profile.industry} • Status:{" "}
                            {EMPLOYMENT_LABELS[profile.employmentStatus]}
                          </p>
                        </div>

                        {/* Locked or Unlocked Bottom Half */}
                        {profile.isUnlocked ? (
                          <div className="p-4 bg-canvas/70 space-y-2.5 text-xs">
                            <div className="flex items-center gap-1.5 font-mono text-[11px] text-envy">
                              <UnlockIcon className="w-3.5 h-3.5" />
                              <span>TERBUKA • {profile.roleTitle}</span>
                            </div>
                            <p className="text-secondary leading-relaxed">
                              <strong className="text-primary">
                                Loncatan karier:
                              </strong>{" "}
                              {profile.careerJumpSummary}
                            </p>
                            {profile.coreSkills && profile.coreSkills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {profile.coreSkills.map((sk) => (
                                  <span
                                    key={sk}
                                    className="px-2 py-0.5 border border-subtle bg-surface rounded-[2px] font-mono text-[11px] text-primary"
                                  >
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p className="text-secondary leading-relaxed">
                              <strong className="text-primary">
                                Side income:
                              </strong>{" "}
                              {profile.sideIncomeDetail}
                            </p>
                          </div>
                        ) : (
                          <div className="p-4 bg-canvas/70">
                            <p className="font-mono text-[11px] tracking-wider text-amber mb-2">
                              JALUR KARIER, SKILL & SIDE INCOME
                            </p>
                            <div
                              aria-hidden="true"
                              className="space-y-1 text-sm text-secondary blur-[6px] select-none pointer-events-none"
                            >
                              <p>
                                Mulai dari peran junior lokal Rp 5 jt lalu naik
                                melalui posisi spesialis regional dalam 2 tahun.
                              </p>
                              <p>
                                Keahlian inti + sumber side income bulanan dari
                                proyek retainer dan aset digital.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleLockedCardTap(profile.id)}
                              className="mt-4 w-full min-h-[46px] px-4 bg-elevated border border-amber text-amber hover:bg-amber hover:text-canvas rounded-[4px] font-mono text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors active:translate-y-[1px]"
                            >
                              <LockIcon className="w-4 h-4 shrink-0" />
                              <span>
                                BUKA RAHASIA MEREKA (
                                {formatRupiah(
                                  result.recommendedPlaybook.priceIdr
                                ).toUpperCase()}
                                ) →
                              </span>
                            </button>
                          </div>
                        )}
                      </article>
                    </ParallaxLayer>
                  );
                })}
              </div>
            )}
          </section>

          {/* BLOK 4: SLOT AFILIASI KONTEKSTUAL */}
          <section className="px-4 py-6 bg-surface/30">
            <div className="border border-subtle bg-surface rounded-[2px] p-4">
              <p className="font-mono text-[11px] tracking-wider text-muted">
                [ {result.affiliateSlot.label} ]
              </p>
              <h2 className="mt-1.5 text-base font-bold text-primary">
                {result.affiliateSlot.title}
              </h2>
              <p className="mt-1 text-sm text-secondary leading-relaxed">
                {result.affiliateSlot.description}
              </p>
              <Link
                href={result.affiliateSlot.href}
                className="mt-3 inline-flex items-center min-h-[44px] font-mono text-xs font-bold text-envy hover:underline"
              >
                {result.affiliateSlot.ctaLabel}
              </Link>
              <p className="mt-1 font-mono text-[11px] text-muted">
                {result.affiliateSlot.disclosure}
              </p>
            </div>
          </section>
        </main>

        <footer className="border-t border-subtle px-4 py-5 flex items-center justify-between gap-3 font-mono text-xs text-muted">
          <span>Estimasi statistik anonim.</span>
          <Link
            href="/privasi"
            className="min-h-[44px] inline-flex items-center text-secondary hover:text-envy"
          >
            Privasi & Rumus
          </Link>
        </footer>
      </div>

      <PaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        sessionToken={result.sessionToken}
        playbookMeta={result.recommendedPlaybook}
        alreadyUnlocked={isUnlocked}
        onUnlocked={() => void refreshResult()}
      />
    </div>
  );
}
