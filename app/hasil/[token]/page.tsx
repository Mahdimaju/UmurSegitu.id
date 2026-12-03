import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResultClient } from "@/components/ResultClient";
import { getBenchmarkResult } from "@/lib/store";

export const metadata: Metadata = {
  title: "Hasil Skor Persentil | UmurSegitu.id",
  description:
    "Skor persentil penghasilan, tabungan, kartu siap bagikan, dan feed profil lebih muda secara anonim.",
};

function ResultLoadingState() {
  return (
    <div className="min-h-dvh bg-canvas text-primary flex flex-col">
      <div className="w-full max-w-[520px] mx-auto min-h-dvh sm:border-x sm:border-subtle px-4 py-8">
        <p className="font-mono text-xs text-envy">
          MEMUAT SKOR PERSENTIL ANONIM...
        </p>
        <div className="mt-6 space-y-4" aria-busy="true" aria-live="polite">
          <div className="h-14 w-48 bg-surface border border-subtle rounded-[2px]" />
          <div className="h-36 w-full bg-surface border border-subtle rounded-[2px]" />
          <div className="h-24 w-full bg-surface border border-subtle rounded-[2px]" />
        </div>
      </div>
    </div>
  );
}

async function ResultLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = token ? getBenchmarkResult(token) : null;

  if (!result) {
    return (
      <div className="min-h-dvh bg-canvas text-primary flex flex-col">
        <div className="w-full max-w-[520px] mx-auto min-h-dvh sm:border-x sm:border-subtle flex flex-col">
          <header className="h-12 px-4 border-b border-subtle flex items-center justify-between">
            <Link
              href="/"
              className="font-mono text-xs font-bold tracking-wider text-primary"
            >
              UMURSEGITU.ID
            </Link>
          </header>
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 px-4 py-12 flex flex-col justify-center"
          >
            <div className="border border-alert bg-surface rounded-[2px] p-6">
              <p className="font-mono text-xs font-bold text-alert">
                TOKEN HASIL TIDAK DITEMUKAN
              </p>
              <h1 className="mt-2 text-xl font-bold text-primary">
                Data komparasi untuk tautan ini tidak tersedia.
              </h1>
              <p className="mt-2 text-sm text-secondary leading-relaxed">
                Tautan mungkin salah salin atau sesi belum pernah dibuat di
                server ini. Isi ulang data anonim dalam 30 detik untuk membuat
                skor persentil baru.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/cek"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 bg-envy text-canvas border border-envy rounded-[4px] font-mono text-xs font-bold hover:bg-envy-active"
                >
                  CEK POSISIMU SEKARANG →
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 bg-canvas text-primary border border-control rounded-[4px] font-mono text-xs font-bold hover:border-envy"
                >
                  KEMBALI KE BERANDA
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return <ResultClient initialResult={result} />;
}

export default function ResultPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<ResultLoadingState />}>
      <ResultLoader params={params} />
    </Suspense>
  );
}
