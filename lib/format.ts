// Client-safe currency & compact IDR formatters (zero Node crypto imports)
export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return "Rp " + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatDots(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseRupiahInput(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
}

export function formatCompactIdr(amount: number): string {
  if (amount >= 1_000_000_000) {
    const val = (amount / 1_000_000_000)
      .toFixed(1)
      .replace(/\.0$/, "")
      .replace(".", ",");
    return `Rp ${val} M`;
  }
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000)
      .toFixed(1)
      .replace(/\.0$/, "")
      .replace(".", ",");
    return `Rp ${val} jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)} rb`;
  }
  return `Rp ${Math.round(amount)}`;
}
