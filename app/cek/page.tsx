import type { Metadata } from "next";
import { CheckFormClient } from "@/components/CheckFormClient";
import { REGIONAL_BASELINES } from "@/lib/seed-data";

export const metadata: Metadata = {
  title: "Cek Persentil Anonim | UmurSegitu.id",
  description:
    "Isi usia, kota, penghasilan, dan tabungan secara anonim dalam 3 langkah untuk melihat posisi persentil finansialmu.",
};

export default function CheckPage() {
  return <CheckFormClient cities={REGIONAL_BASELINES} />;
}
