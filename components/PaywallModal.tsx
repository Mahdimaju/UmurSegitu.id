"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, CloseIcon, DownloadIcon, LockIcon, UnlockIcon } from "./Icons";
import { formatRupiah } from "@/lib/format";
import { EMPLOYMENT_LABELS } from "@/lib/seed-data";
import type { Playbook } from "@/lib/types";

interface PaywallModalProps {
  open: boolean;
  onClose: () => void;
  sessionToken: string;
  playbookMeta: {
    id: string;
    slug: string;
    title: string;
    priceIdr: number;
    caseCount: number;
    teaserSummary: string;
  };
  alreadyUnlocked: boolean;
  onUnlocked: () => void;
}

interface CheckoutState {
  orderId: string;
  status: "pending" | "paid" | "expired" | "failed";
  amountIdr: number;
  qrisPayload: string;
  sandboxMode: boolean;
  demoWebhookSignature?: string;
}

// Deterministic high-contrast 25x25 QR-style finder + data matrix SVG from payload string
function buildDeterministicQrSvg(payload: string): string {
  const size = 25;
  const cells: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const border = x === 0 || x === 6 || y === 0 || y === 6;
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        cells[oy + y][ox + x] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTopLeft = x < 8 && y < 8;
      const inTopRight = x >= size - 8 && y < 8;
      const inBottomLeft = x < 8 && y >= size - 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      if (x === 6 || y === 6) {
        cells[y][x] = (x + y) % 2 === 0;
        continue;
      }
      hash ^= (x * 31 + y * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      cells[y][x] = ((hash >>> 15) & 1) === 1;
    }
  }

  const rects: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (cells[y][x]) {
        rects.push(`<rect x="${x + 2}" y="${y + 2}" width="1" height="1" fill="#09090B" />`);
      }
    }
  }

  const view = size + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${view} ${view}" width="220" height="220" shape-rendering="crispEdges"><rect width="${view}" height="${view}" fill="#FFFFFF"/>${rects.join("")}</svg>`;
}

export function PaywallModal({
  open,
  onClose,
  sessionToken,
  playbookMeta,
  alreadyUnlocked,
  onUnlocked,
}: PaywallModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [buyerEmail, setBuyerEmail] = useState("");
  const [checkout, setCheckout] = useState<CheckoutState | null>(null);
  const [playbook, setPlaybook] = useState<Playbook | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const loading =
    open &&
    !errorMsg &&
    ((alreadyUnlocked && !playbook) || (!alreadyUnlocked && !checkout));

  const fetchFullPlaybook = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/playbooks/${encodeURIComponent(playbookMeta.slug)}?token=${encodeURIComponent(sessionToken)}`
      );
      if (res.ok) {
        const data = (await res.json()) as Playbook & { unlocked: boolean };
        if (data.unlocked) {
          setPlaybook(data);
        }
      }
    } catch {
      setErrorMsg("Gagal memuat isi Playbook. Silakan coba lagi.");
    }
  }, [playbookMeta.slug, sessionToken]);

  // Open lifecycle: fetch unlocked playbook or create/resume QRIS checkout
  useEffect(() => {
    if (!open) return;
    let active = true;

    async function loadModalData() {
      if (alreadyUnlocked) {
        try {
          const res = await fetch(
            `/api/playbooks/${encodeURIComponent(playbookMeta.slug)}?token=${encodeURIComponent(sessionToken)}`
          );
          if (!active) return;
          if (res.ok) {
            const data = (await res.json()) as Playbook & { unlocked: boolean };
            if (active && data.unlocked) setPlaybook(data);
          }
        } catch {
          if (active) setErrorMsg("Gagal memuat isi Playbook. Silakan coba lagi.");
        }
        return;
      }

      if (checkout) return;

      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionToken,
            playbookSlug: playbookMeta.slug,
          }),
        });
        const data = (await res.json()) as CheckoutState & { error?: string };
        if (!active) return;
        if (!res.ok) {
          setErrorMsg(data.error || "Gagal membuat kode QRIS.");
          return;
        }
        setCheckout(data);
        if (data.status === "paid") {
          onUnlocked();
          await fetchFullPlaybook();
        }
      } catch {
        if (active) {
          setErrorMsg("Koneksi bermasalah saat membuat tagihan QRIS.");
        }
      }
    }

    void loadModalData();
    return () => {
      active = false;
    };
  }, [open, alreadyUnlocked, checkout, fetchFullPlaybook, onUnlocked, playbookMeta.slug, sessionToken]);

  // Poll pending QRIS status every 4 seconds
  useEffect(() => {
    if (!open || !checkout || checkout.status !== "pending") return;
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/checkout?orderId=${encodeURIComponent(checkout.orderId)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { status: CheckoutState["status"] };
        if (data.status === "paid") {
          setCheckout((prev) => (prev ? { ...prev, status: "paid" } : prev));
          setStatusNotice("Pembayaran QRIS terverifikasi. Akses Playbook dibuka.");
          onUnlocked();
          void fetchFullPlaybook();
        }
      } catch {
        // Ignore transient polling hiccup
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [open, checkout, onUnlocked, fetchFullPlaybook]);

  // Accessible focus trap + Escape close (R-32, R-26)
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  const qrSvg = useMemo(
    () => (checkout ? buildDeterministicQrSvg(checkout.qrisPayload) : ""),
    [checkout]
  );

  function handleSaveQr() {
    if (!qrSvg || !checkout) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `QRIS-${checkout.orderId}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatusNotice("Gambar QRIS berhasil disimpan ke perangkatmu.");
  }

  async function handleSimulateSandboxPaid() {
    if (!checkout?.demoWebhookSignature) return;
    setSimulating(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/webhooks/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-signature": checkout.demoWebhookSignature,
        },
        body: JSON.stringify({
          orderId: checkout.orderId,
          status: "paid",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Simulasi webhook gagal.");
        return;
      }
      setCheckout((prev) => (prev ? { ...prev, status: "paid" } : prev));
      setStatusNotice("Pembayaran sandbox terverifikasi via webhook HMAC. Playbook terbuka.");
      onUnlocked();
      await fetchFullPlaybook();
    } catch {
      setErrorMsg("Gagal menghubungi webhook pembayaran.");
    } finally {
      setSimulating(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-canvas/85 p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="paywall-modal-title"
        className="w-full max-w-[500px] max-h-[90dvh] overflow-y-auto bg-surface border-t sm:border border-strong rounded-t-[4px] sm:rounded-[2px] flex flex-col"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-surface border-b border-subtle px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold">
            {playbook ? (
              <>
                <UnlockIcon className="w-4 h-4 text-envy" />
                <span className="text-envy">PLAYBOOK TERBUKA</span>
              </>
            ) : (
              <>
                <LockIcon className="w-4 h-4 text-amber" />
                <span className="text-amber">BUKA PLAYBOOK TOP 10%</span>
              </>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela Playbook"
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center text-secondary hover:text-primary"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          {statusNotice && (
            <div
              role="status"
              aria-live="polite"
              className="border border-envy bg-canvas px-3.5 py-2.5 rounded-[2px] font-mono text-xs text-envy flex items-center gap-2"
            >
              <CheckIcon className="w-4 h-4 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="border border-alert bg-canvas px-3.5 py-2.5 rounded-[2px] font-mono text-xs text-alert"
            >
              {errorMsg}
            </div>
          )}

          {/* UNLOCKED PLAYBOOK READER */}
          {playbook ? (
            <div className="space-y-4">
              <div>
                <h2
                  id="paywall-modal-title"
                  className="text-lg font-bold text-primary leading-snug"
                >
                  {playbook.title}
                </h2>
                <p className="mt-1 text-sm text-secondary">
                  {playbook.cases.length} studi kasus anonim terkurasi lengkap
                  dengan timeline loncatan gaji, keahlian utama, dan arus kas
                  sampingan.
                </p>
              </div>

              <div className="space-y-4">
                {playbook.cases.map((item) => (
                  <article
                    key={item.id}
                    className="border border-subtle bg-canvas rounded-[2px] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-subtle pb-3">
                      <div>
                        <p className="font-mono text-[11px] text-secondary">
                          USIA {item.age} THN • {item.cityName.toUpperCase()} •{" "}
                          {EMPLOYMENT_LABELS[item.employmentStatus].toUpperCase()}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-primary">
                          {item.roleTitle}
                        </h3>
                      </div>
                      <span className="font-mono text-sm font-bold text-envy shrink-0">
                        {formatRupiah(item.monthlyIncome)}/bln
                      </span>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] text-muted mb-1.5">
                        RIWAYAT LONCATAN GAJI
                      </p>
                      <ol className="space-y-1.5 text-xs">
                        {item.salaryTimeline.map((step) => (
                          <li
                            key={`${item.id}-${step.yearLabel}`}
                            className="flex items-baseline justify-between gap-2 font-mono"
                          >
                            <span className="text-secondary">
                              <strong className="text-primary">{step.yearLabel}:</strong>{" "}
                              {step.role}
                            </span>
                            <span className="text-envy shrink-0">
                              {step.monthlyIdr}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] text-muted mb-1.5">
                        SKILL YANG DIBAYAR MAHAL
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.coreSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-1 border border-subtle bg-surface rounded-[2px] font-mono text-[11px] text-primary"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-subtle text-xs space-y-1.5">
                      <p className="text-secondary">
                        <strong className="text-primary">Side income:</strong>{" "}
                        {item.sideIncomeDetail}
                      </p>
                      <p className="text-secondary">
                        <strong className="text-primary">Titik balik:</strong>{" "}
                        {item.keyTurningPoint}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            /* LOCKED QRIS CHECKOUT VIEW (Design §3.4) */
            <>
              <div>
                <h2
                  id="paywall-modal-title"
                  className="text-lg font-bold text-primary leading-snug"
                >
                  {playbookMeta.title}
                </h2>
                <p className="mt-1.5 text-sm text-secondary">
                  {playbookMeta.teaserSummary}
                </p>
              </div>

              <ul className="space-y-2 border-y border-subtle py-3.5 text-sm text-secondary">
                <li className="flex gap-2.5">
                  <span className="font-mono text-envy font-bold">01</span>
                  <span>
                    Riwayat loncatan gaji tahun ke tahun responden anonim
                    kelompok Top 10%.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-envy font-bold">02</span>
                  <span>
                    Daftar skill spesifik, sertifikasi, dan strategi negosiasi
                    kompensasi yang benar-benar dipakai.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-envy font-bold">03</span>
                  <span>
                    Rincian side income riil sekaligus membuka seluruh kartu
                    terkunci pada feed Yang Lebih Muda.
                  </span>
                </li>
              </ul>

              <div className="flex items-baseline justify-between gap-3 bg-canvas border border-subtle rounded-[2px] px-4 py-3">
                <div>
                  <p className="font-mono text-xl font-bold text-primary">
                    {formatRupiah(playbookMeta.priceIdr)}
                  </p>
                  <p className="text-xs text-secondary">
                    Bayar sekali via QRIS. Akses langsung terbuka di browser.
                  </p>
                </div>
                <span className="px-2 py-1 rounded-[2px] bg-amber text-canvas font-mono text-[11px] font-bold whitespace-nowrap shrink-0">
                  {checkout?.status === "pending" ? "MENUNGGU QRIS" : "QRIS"}
                </span>
              </div>

              {/* Optional receipt email */}
              <div>
                <label
                  htmlFor="buyer-email-input"
                  className="block font-mono text-[11px] text-secondary mb-1.5"
                >
                  EMAIL PENERIMA AKSES ULANG (OPSIONAL)
                </label>
                <input
                  id="buyer-email-input"
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full min-h-[44px] px-3 bg-canvas border border-control rounded-[4px] text-sm text-primary placeholder:text-muted focus:border-envy"
                />
              </div>

              {/* High-contrast white QRIS container with 16px padding (Design §3.4) */}
              {loading && !checkout ? (
                <div className="py-10 text-center font-mono text-xs text-secondary border border-subtle bg-canvas rounded-[2px]">
                  Membuat kode QRIS dinamis...
                </div>
              ) : checkout ? (
                <div className="border border-strong bg-canvas rounded-[2px] p-4 flex flex-col items-center text-center">
                  <div className="bg-white p-4 rounded-[2px] inline-flex flex-col items-center">
                    <div
                      role="img"
                      aria-label={`Kode QRIS untuk pesanan ${checkout.orderId}`}
                      className="w-[220px] h-[220px]"
                      dangerouslySetInnerHTML={{ __html: qrSvg }}
                    />
                    <span className="mt-2 font-mono text-[11px] font-bold text-[#09090B]">
                      QRIS • {formatRupiah(checkout.amountIdr)}
                    </span>
                  </div>

                  <p className="mt-3 font-mono text-[11px] text-muted">
                    ORDER ID: {checkout.orderId}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-amber">
                    Status: mengecek verifikasi pembayaran otomatis...
                  </p>

                  <div className="mt-4 w-full flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleSaveQr}
                      className="w-full min-h-[46px] px-4 border border-control rounded-[4px] bg-surface font-mono text-xs font-bold text-primary hover:border-envy hover:text-envy inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <DownloadIcon className="w-4 h-4" />
                      <span>SIMPAN GAMBAR QRIS</span>
                    </button>

                    {checkout.sandboxMode && checkout.demoWebhookSignature && (
                      <div className="pt-2 border-t border-subtle">
                        <p className="font-mono text-[11px] text-muted mb-2">
                          [MODE DEMO SANDBOX] Payment gateway live belum
                          dikonfigurasi. Uji alur webhook HMAC secara langsung:
                        </p>
                        <button
                          type="button"
                          disabled={simulating}
                          onClick={() => void handleSimulateSandboxPaid()}
                          className="w-full min-h-[48px] px-4 bg-envy text-canvas border border-envy rounded-[4px] font-mono text-xs font-bold hover:bg-envy-active active:translate-y-[1px] disabled:opacity-50 transition-colors"
                        >
                          {simulating
                            ? "MEMVERIFIKASI WEBHOOK..."
                            : "SIMULASIKAN PEMBAYARAN BERHASIL (SANDBOX)"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
