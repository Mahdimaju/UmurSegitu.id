"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftIcon, CheckIcon, SearchIcon } from "./Icons";
import { formatDots, formatRupiah, parseRupiahInput } from "@/lib/format";
import { EMPLOYMENT_LABELS, INDUSTRIES } from "@/lib/seed-data";
import type { EmploymentStatus, RegionalBaseline } from "@/lib/types";

interface CheckFormClientProps {
  cities: RegionalBaseline[];
}

const STATUS_OPTIONS: { value: EmploymentStatus; label: string }[] = [
  { value: "employee", label: EMPLOYMENT_LABELS.employee },
  { value: "freelance", label: EMPLOYMENT_LABELS.freelance },
  { value: "business", label: EMPLOYMENT_LABELS.business },
  { value: "student", label: EMPLOYMENT_LABELS.student },
];

const SAVINGS_PRESETS = [
  { label: "< 5 Jt", amount: 3_000_000 },
  { label: "25 Jt", amount: 25_000_000 },
  { label: "100 Jt", amount: 100_000_000 },
  { label: "500 Jt+", amount: 500_000_000 },
];

export function CheckFormClient({ cities }: CheckFormClientProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [age, setAge] = useState<number>(25);
  const [ageText, setAgeText] = useState<string>("25");
  const [cityCode, setCityCode] = useState<string>("JKT");
  const [cityQuery, setCityQuery] = useState<string>("");
  const [cityOpen, setCityOpen] = useState<boolean>(false);
  const [employmentStatus, setEmploymentStatus] =
    useState<EmploymentStatus>("employee");

  // Step 2
  const [monthlyIncome, setMonthlyIncome] = useState<number>(8_500_000);
  const [incomeText, setIncomeText] = useState<string>("8.500.000");
  const [totalSavings, setTotalSavings] = useState<number>(25_000_000);
  const [savingsText, setSavingsText] = useState<string>("25.000.000");
  const [industry, setIndustry] = useState<string>(INDUSTRIES[0]);
  const [roleTitle, setRoleTitle] = useState<string>("");

  // Step 3 + Honeypot
  const [incomeSourceNote, setIncomeSourceNote] = useState<string>("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState<string>("");

  // UI states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [existingToken, setExistingToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [processingLineIdx, setProcessingLineIdx] = useState<number>(0);

  const cityBoxRef = useRef<HTMLDivElement>(null);

  const selectedCity = useMemo(
    () => cities.find((c) => c.cityCode === cityCode) ?? cities[0],
    [cities, cityCode]
  );

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) {
      return [...cities].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
    }
    return cities.filter(
      (c) =>
        c.cityName.toLowerCase().includes(q) ||
        c.province.toLowerCase().includes(q) ||
        c.cityCode.toLowerCase().includes(q)
    );
  }, [cities, cityQuery]);

  const incomePresets = useMemo(
    () => [
      { label: "UMR", amount: Math.round(selectedCity.umrAmount / 100_000) * 100_000 },
      { label: "5 Jt", amount: 5_000_000 },
      { label: "10 Jt", amount: 10_000_000 },
      { label: "20 Jt", amount: 20_000_000 },
      { label: "50 Jt+", amount: 50_000_000 },
    ],
    [selectedCity]
  );

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (cityBoxRef.current && !cityBoxRef.current.contains(e.target as Node)) {
        setCityOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const processingLines = useMemo(
    () => [
      `Membandingkan dengan data usia ${age} di ${selectedCity.cityName}...`,
      "Menghitung distribusi persentil hibrida...",
      "Mencari profil yang lebih muda...",
    ],
    [age, selectedCity.cityName]
  );

  function updateAge(next: number) {
    const clamped = Math.max(18, Math.min(60, next));
    setAge(clamped);
    setAgeText(String(clamped));
    setErrorMsg(null);
  }

  function handleAgeInput(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    setAgeText(digits);
    const parsed = Number.parseInt(digits, 10);
    if (!Number.isNaN(parsed)) {
      setAge(parsed);
    }
    setErrorMsg(null);
  }

  function setIncomeValue(amount: number) {
    const bounded = Math.max(0, Math.min(500_000_000, amount));
    setMonthlyIncome(bounded);
    setIncomeText(bounded === 0 ? "0" : formatDots(bounded));
    setErrorMsg(null);
  }

  function setSavingsValue(amount: number) {
    const bounded = Math.max(0, Math.min(50_000_000_000, amount));
    setTotalSavings(bounded);
    setSavingsText(bounded === 0 ? "0" : formatDots(bounded));
    setErrorMsg(null);
  }

  function validateStep1(): boolean {
    const parsedAge = Number.parseInt(ageText, 10);
    if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 60) {
      setErrorMsg("Usia wajib diisi antara 18 sampai 60 tahun.");
      return false;
    }
    if (!selectedCity) {
      setErrorMsg("Pilih kota atau kabupaten domisili.");
      return false;
    }
    setAge(parsedAge);
    setErrorMsg(null);
    return true;
  }

  function validateStep2(): boolean {
    if (monthlyIncome < 0 || monthlyIncome > 500_000_000) {
      setErrorMsg("Penghasilan bulanan harus antara Rp 0 hingga Rp 500.000.000.");
      return false;
    }
    if (totalSavings < 0) {
      setErrorMsg("Estimasi tabungan tidak boleh negatif.");
      return false;
    }
    setErrorMsg(null);
    return true;
  }

  function handleNext() {
    if (step === 1 && validateStep1()) {
      setStep(2);
      window.scrollTo({ top: 0 });
    } else if (step === 2 && validateStep2()) {
      setStep(3);
      window.scrollTo({ top: 0 });
    }
  }

  function handleBack() {
    setErrorMsg(null);
    if (step === 3) setStep(2);
    else if (step === 2) setStep(1);
    else router.push("/");
  }

  async function submitForm(skipNote = false) {
    if (!validateStep1() || !validateStep2()) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    setExistingToken(null);
    setProcessingLineIdx(0);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minDelayMs = reducedMotion ? 150 : 1200;
    const startedAt = Date.now();

    let t1: number | undefined;
    let t2: number | undefined;
    if (!reducedMotion) {
      t1 = window.setTimeout(() => setProcessingLineIdx(1), 400);
      t2 = window.setTimeout(() => setProcessingLineIdx(2), 820);
    }

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age,
          cityCode,
          employmentStatus,
          industry,
          roleTitle,
          monthlyIncome,
          totalSavings,
          incomeSourceNote: skipNote ? "" : incomeSourceNote,
          website: websiteHoneypot,
        }),
      });

      const data = (await res.json()) as {
        sessionToken?: string;
        error?: string;
        existingToken?: string | null;
      };

      const elapsed = Date.now() - startedAt;
      if (elapsed < minDelayMs) {
        await new Promise((r) => window.setTimeout(r, minDelayMs - elapsed));
      }

      if (!res.ok || !data.sessionToken) {
        setIsSubmitting(false);
        setErrorMsg(data.error || "Gagal menyimpan data. Silakan coba lagi.");
        if (data.existingToken) {
          setExistingToken(data.existingToken);
        }
        return;
      }

      try {
        window.localStorage.setItem("umursegitu_token", data.sessionToken);
      } catch {
        // Ignore storage errors in private browsing
      }

      router.push(`/hasil/${data.sessionToken}`);
    } catch {
      setIsSubmitting(false);
      setErrorMsg("Koneksi terputus saat mengirim data. Periksa jaringan lalu coba lagi.");
    } finally {
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
    }
  }

  const progressWidth = step === 1 ? "33.33%" : step === 2 ? "66.66%" : "100%";

  return (
    <div className="min-h-dvh bg-canvas text-primary flex flex-col">
      <div className="w-full max-w-[480px] mx-auto min-h-dvh flex flex-col sm:border-x sm:border-subtle bg-canvas">
        {/* Progress bar (2px) + Compact Header (48px) */}
        <header className="sticky top-0 z-30 bg-canvas border-b border-subtle">
          <div className="h-[2px] w-full bg-subtle">
            <div
              className="h-full bg-envy transition-all duration-200"
              style={{ width: progressWidth }}
            />
          </div>
          <div className="h-12 px-4 flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              aria-label={step === 1 ? "Kembali ke beranda" : "Kembali ke langkah sebelumnya"}
              className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] -ml-2 px-2 text-secondary hover:text-primary transition-colors font-mono text-xs"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>{step === 1 ? "BERANDA" : "KEMBALI"}</span>
            </button>

            <Link
              href="/"
              className="font-mono text-xs font-bold tracking-wider text-primary"
            >
              UMURSEGITU.ID
            </Link>

            <span
              aria-live="polite"
              className="font-mono text-xs font-bold text-envy"
            >
              0{step} / 03
            </span>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 pt-6 pb-28 flex flex-col"
        >
          {/* Terminal processing overlay (Design §3.2 1.2s micro-interaction) */}
          {isSubmitting ? (
            <section
              aria-live="assertive"
              aria-busy="true"
              className="flex-1 flex flex-col justify-center py-12"
            >
              <div className="border border-strong bg-surface rounded-[2px] p-6">
                <p className="font-mono text-xs tracking-wider text-envy mb-4">
                  MEMPROSES DATA ANONIM
                </p>
                <ol className="space-y-3 font-mono text-sm">
                  {processingLines.map((line, idx) => {
                    const active = idx === processingLineIdx;
                    const done = idx < processingLineIdx;
                    return (
                      <li
                        key={line}
                        className={`flex items-start gap-2.5 ${
                          active
                            ? "text-primary font-bold"
                            : done
                            ? "text-envy"
                            : "text-muted"
                        }`}
                      >
                        <span className="shrink-0">
                          {done ? "[OK]" : active ? "[>>]" : "[  ]"}
                        </span>
                        <span>{line}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (step < 3) handleNext();
                else void submitForm(false);
              }}
              className="flex-1 flex flex-col gap-6"
            >
              {errorMsg && (
                <div
                  role="alert"
                  className="border border-alert bg-surface px-4 py-3 rounded-[2px] text-sm text-alert font-mono"
                >
                  <p>{errorMsg}</p>
                  {existingToken && (
                    <Link
                      href={`/hasil/${existingToken}`}
                      className="mt-2 inline-flex items-center min-h-[44px] text-xs font-bold text-envy underline"
                    >
                      Buka hasil komparasi terakhirmu →
                    </Link>
                  )}
                </div>
              )}

              {/* STEP 1: PROFIL DASAR */}
              {step === 1 && (
                <>
                  <div>
                    <h1 className="text-[22px] font-bold tracking-[-0.02em] leading-snug text-primary">
                      Profil dasar
                    </h1>
                    <p className="mt-1 text-sm text-secondary">
                      Dipakai untuk mencocokkan kelompok usia dan patokan UMR
                      kotamu.
                    </p>
                  </div>

                  {/* Age input with large tactile -/+ buttons */}
                  <div className="border border-subtle bg-surface rounded-[2px] p-4">
                    <label
                      htmlFor="age-input"
                      className="block font-mono text-xs tracking-wider text-secondary mb-3"
                    >
                      USIA SAAT INI (18 SAMPAI 60 TAHUN)
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateAge(age - 1)}
                        disabled={age <= 18}
                        aria-label="Kurangi usia 1 tahun"
                        className="min-h-[52px] min-w-[52px] border border-control rounded-[4px] bg-elevated font-mono text-xl font-bold text-primary hover:border-envy active:translate-y-[1px] disabled:opacity-40"
                      >
                        -
                      </button>
                      <input
                        id="age-input"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={ageText}
                        onChange={(e) => handleAgeInput(e.target.value)}
                        onBlur={() => {
                          const n = Number.parseInt(ageText, 10);
                          if (!Number.isNaN(n)) updateAge(n);
                        }}
                        className="flex-1 min-w-0 min-h-[52px] text-center bg-canvas border border-control rounded-[4px] font-mono text-2xl font-bold text-primary focus:border-envy"
                      />
                      <button
                        type="button"
                        onClick={() => updateAge(age + 1)}
                        disabled={age >= 60}
                        aria-label="Tambah usia 1 tahun"
                        className="min-h-[52px] min-w-[52px] border border-control rounded-[4px] bg-elevated font-mono text-xl font-bold text-primary hover:border-envy active:translate-y-[1px] disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Searchable City Combobox */}
                  <div
                    ref={cityBoxRef}
                    className="border border-subtle bg-surface rounded-[2px] p-4 relative"
                  >
                    <label
                      htmlFor="city-search"
                      className="block font-mono text-xs tracking-wider text-secondary mb-2"
                    >
                      KOTA / KABUPATEN DOMISILI
                    </label>
                    <div className="relative">
                      <SearchIcon className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="city-search"
                        type="text"
                        role="combobox"
                        aria-expanded={cityOpen}
                        aria-controls="city-listbox"
                        aria-autocomplete="list"
                        placeholder="Cari kota (misal: Bandung, Surabaya...)"
                        value={cityOpen ? cityQuery : `${selectedCity.cityName}, ${selectedCity.province}`}
                        onFocus={() => {
                          setCityOpen(true);
                          setCityQuery("");
                        }}
                        onChange={(e) => {
                          setCityQuery(e.target.value);
                          setCityOpen(true);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setCityOpen(false);
                          } else if (e.key === "Enter" && cityOpen && filteredCities[0]) {
                            e.preventDefault();
                            setCityCode(filteredCities[0].cityCode);
                            setCityQuery("");
                            setCityOpen(false);
                          }
                        }}
                        className="w-full min-h-[48px] pl-10 pr-4 bg-canvas border border-control rounded-[4px] text-sm font-medium text-primary placeholder:text-muted focus:border-envy"
                      />
                    </div>

                    <p className="mt-2 font-mono text-[11px] text-muted">
                      Patokan UMR {selectedCity.cityName}:{" "}
                      <span className="text-secondary">
                        {formatRupiah(selectedCity.umrAmount)}
                      </span>
                    </p>

                    {cityOpen && (
                      <ul
                        id="city-listbox"
                        role="listbox"
                        aria-label="Daftar kota dan kabupaten"
                        className="mt-2 max-h-56 overflow-y-auto border border-control bg-canvas rounded-[2px] divide-y divide-subtle"
                      >
                        {filteredCities.length === 0 ? (
                          <li className="px-3.5 py-3 text-xs font-mono text-muted">
                            Kota tidak ditemukan. Coba nama kota besar terdekat.
                          </li>
                        ) : (
                          filteredCities.map((city) => {
                            const selected = city.cityCode === cityCode;
                            return (
                              <li key={city.cityCode} role="option" aria-selected={selected}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCityCode(city.cityCode);
                                    setCityQuery("");
                                    setCityOpen(false);
                                    setErrorMsg(null);
                                  }}
                                  className={`w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between text-left text-sm transition-colors ${
                                    selected
                                      ? "bg-elevated text-envy font-semibold"
                                      : "text-primary hover:bg-elevated"
                                  }`}
                                >
                                  <span>
                                    {city.cityName}{" "}
                                    <span className="text-xs text-muted">
                                      ({city.province})
                                    </span>
                                  </span>
                                  {selected && <CheckIcon className="w-4 h-4 shrink-0" />}
                                </button>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    )}
                  </div>

                  {/* Employment Status 2x2 Grid */}
                  <fieldset className="border border-subtle bg-surface rounded-[2px] p-4">
                    <legend className="font-mono text-xs tracking-wider text-secondary px-1">
                      STATUS PEKERJAAN
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = employmentStatus === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setEmploymentStatus(opt.value)}
                            className={`min-h-[52px] px-3 rounded-[4px] border font-medium text-sm transition-colors active:translate-y-[1px] ${
                              active
                                ? "bg-elevated border-envy text-envy font-bold"
                                : "bg-canvas border-control text-primary hover:border-primary"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </>
              )}

              {/* STEP 2: REALITA FINANSIAL */}
              {step === 2 && (
                <>
                  <div>
                    <h1 className="text-[22px] font-bold tracking-[-0.02em] leading-snug text-primary">
                      Realita finansial
                    </h1>
                    <p className="mt-1 text-sm text-secondary">
                      Isi estimasi jujur. Nominal rupiahmu tidak akan pernah
                      dicetak pada kartu bagikan.
                    </p>
                  </div>

                  {/* Monthly Net Income */}
                  <div className="border border-subtle bg-surface rounded-[2px] p-4">
                    <label
                      htmlFor="income-input"
                      className="block font-mono text-xs tracking-wider text-secondary mb-2.5"
                    >
                      PENGHASILAN BERSIH BULANAN (TAKE-HOME PAY)
                    </label>
                    <div className="flex items-center bg-canvas border border-control rounded-[4px] focus-within:border-envy">
                      <span className="pl-3.5 pr-2 font-mono text-lg font-bold text-secondary select-none">
                        Rp
                      </span>
                      <input
                        id="income-input"
                        type="text"
                        inputMode="numeric"
                        value={incomeText}
                        onChange={(e) => {
                          const parsed = parseRupiahInput(e.target.value);
                          setIncomeValue(parsed);
                        }}
                        placeholder="0"
                        className="w-full min-h-[52px] pr-3.5 bg-transparent font-mono text-2xl font-bold text-primary focus:outline-none"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {incomePresets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setIncomeValue(preset.amount)}
                          className={`min-h-[44px] px-3 rounded-[2px] border font-mono text-xs font-bold transition-colors ${
                            monthlyIncome === preset.amount
                              ? "bg-elevated border-envy text-envy"
                              : "bg-canvas border-control text-secondary hover:text-primary"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    {monthlyIncome > 150_000_000 && (
                      <p className="mt-2.5 font-mono text-[11px] text-amber">
                        Catatan: entri di atas Rp 150 jt/bln tetap dihitung,
                        tetapi ditandai sebagai outlier agar kurva tidak bias.
                      </p>
                    )}
                  </div>

                  {/* Liquid Savings */}
                  <div className="border border-subtle bg-surface rounded-[2px] p-4">
                    <label
                      htmlFor="savings-input"
                      className="block font-mono text-xs tracking-wider text-secondary mb-2.5"
                    >
                      ESTIMASI TABUNGAN & ASET LIKUID
                    </label>
                    <div className="flex items-center bg-canvas border border-control rounded-[4px] focus-within:border-envy">
                      <span className="pl-3.5 pr-2 font-mono text-lg font-bold text-secondary select-none">
                        Rp
                      </span>
                      <input
                        id="savings-input"
                        type="text"
                        inputMode="numeric"
                        value={savingsText}
                        onChange={(e) => {
                          const parsed = parseRupiahInput(e.target.value);
                          setSavingsValue(parsed);
                        }}
                        placeholder="0"
                        className="w-full min-h-[52px] pr-3.5 bg-transparent font-mono text-2xl font-bold text-primary focus:outline-none"
                      />
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-muted">
                      Termasuk rekening bank, deposito, reksa dana, saham, emas,
                      atau kripto likuid.
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {SAVINGS_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setSavingsValue(preset.amount)}
                          className={`min-h-[44px] px-3 rounded-[2px] border font-mono text-xs font-bold transition-colors ${
                            totalSavings === preset.amount
                              ? "bg-elevated border-envy text-envy"
                              : "bg-canvas border-control text-secondary hover:text-primary"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Industry + Optional Role */}
                  <div className="border border-subtle bg-surface rounded-[2px] p-4 space-y-4">
                    <div>
                      <label
                        htmlFor="industry-select"
                        className="block font-mono text-xs tracking-wider text-secondary mb-2"
                      >
                        INDUSTRI UTAMA
                      </label>
                      <select
                        id="industry-select"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        className="w-full min-h-[48px] px-3.5 bg-canvas border border-control rounded-[4px] text-sm text-primary focus:border-envy"
                      >
                        {INDUSTRIES.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="role-input"
                        className="block font-mono text-xs tracking-wider text-secondary mb-2"
                      >
                        JABATAN / PERAN SINGKAT (OPSIONAL)
                      </label>
                      <input
                        id="role-input"
                        type="text"
                        maxLength={80}
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                        placeholder="Contoh: Product Analyst, Staf Operasional"
                        className="w-full min-h-[48px] px-3.5 bg-canvas border border-control rounded-[4px] text-sm text-primary placeholder:text-muted focus:border-envy"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* STEP 3: KONTRIBUSI OPSIONAL & GATE UNLOCK */}
              {step === 3 && (
                <>
                  <div>
                    <h1 className="text-[22px] font-bold tracking-[-0.02em] leading-snug text-primary">
                      Satu catatan opsional sebelum skor dibuka
                    </h1>
                    <p className="mt-1 text-sm text-secondary">
                      Membantu kurasi anonim Playbook komunitas. Kamu boleh
                      langsung lewati.
                    </p>
                  </div>

                  <div className="border border-subtle bg-surface rounded-[2px] p-4">
                    <label
                      htmlFor="source-note"
                      className="block font-mono text-xs tracking-wider text-secondary mb-2.5"
                    >
                      DARI MANA SUMBER PENGHASILAN UTAMAMU ATAU SIDE INCOME
                      TERBESAR?
                    </label>
                    <textarea
                      id="source-note"
                      rows={3}
                      maxLength={400}
                      value={incomeSourceNote}
                      onChange={(e) => setIncomeSourceNote(e.target.value)}
                      placeholder="Contoh: Gaji karyawan penuh waktu + jasa desain akhir pekan."
                      className="w-full p-3.5 bg-canvas border border-control rounded-[4px] text-sm text-primary placeholder:text-muted focus:border-envy resize-none"
                    />
                  </div>

                  {/* Honeypot anti-bot trap (PRD §9.2) */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] opacity-0 pointer-events-none"
                  >
                    <label htmlFor="website-field">Website</label>
                    <input
                      id="website-field"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteHoneypot}
                      onChange={(e) => setWebsiteHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Receipt summary before submit */}
                  <div className="border border-strong bg-surface rounded-[2px] p-4">
                    <p className="font-mono text-[11px] tracking-wider text-muted pb-2.5 border-b border-subtle">
                      RINGKASAN DATA ANONIM
                    </p>
                    <dl className="mt-3 space-y-2 font-mono text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-secondary">Profil</dt>
                        <dd className="text-primary">
                          Usia {age} • {selectedCity.cityName} •{" "}
                          {EMPLOYMENT_LABELS[employmentStatus]}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-secondary">Penghasilan / bln</dt>
                        <dd className="text-envy font-bold">
                          {formatRupiah(monthlyIncome)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-secondary">Tabungan likuid</dt>
                        <dd className="text-primary">
                          {formatRupiah(totalSavings)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-secondary">Industri</dt>
                        <dd className="text-primary text-right">{industry}</dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => void submitForm(true)}
                    className="w-full min-h-[48px] px-4 border border-control rounded-[4px] bg-surface font-mono text-xs font-bold text-secondary hover:text-primary hover:border-primary transition-colors"
                  >
                    LEWATI CATATAN & LIHAT HASIL
                  </button>
                </>
              )}
            </form>
          )}
        </main>

        {/* Sticky Bottom CTA Bar (thumb-friendly mobile terminal) */}
        {!isSubmitting && (
          <div className="sticky bottom-0 z-20 bg-canvas/95 border-t border-subtle px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="w-full min-h-[52px] bg-envy text-canvas border border-envy rounded-[4px] font-mono text-sm font-bold tracking-wide hover:bg-envy-active active:translate-y-[1px] transition-colors"
              >
                {step === 1 ? "LANJUT KE REALITA FINANSIAL →" : "LANJUT KE LANGKAH TERAKHIR →"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void submitForm(false)}
                className="w-full min-h-[52px] bg-envy text-canvas border border-envy rounded-[4px] font-mono text-sm font-bold tracking-wide hover:bg-envy-active active:translate-y-[1px] transition-colors"
              >
                HITUNG PERSENTILKU →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
