import type { HisaabEntry, ImpactKey } from "@/types";

/**
 * ─────────────────────────────────────────────────────────────
 *  HISAAB (open accounts)
 *  Add one entry for every amount received and every purchase.
 *  - kind "in": money received (do not write donor names unless they agreed)
 *  - kind "out": money spent, with quantity + impact for the counters
 *  - billUrl: put the bill photo/PDF in /public/bills and link it here
 *  The Home page counters are calculated from this list only.
 * ─────────────────────────────────────────────────────────────
 */
export const hisaabEntries: HisaabEntry[] = [
  // {
  //   id: "2026-12-04-blankets",
  //   date: "2026-12-04",
  //   kind: "out",
  //   cause: "vastra",
  //   title: { en: "40 blankets, Station Road drive", hi: "40 कंबल, स्टेशन रोड ड्राइव" },
  //   amount: 16000,
  //   quantity: 40,
  //   impact: "blankets",
  //   billUrl: "/bills/2026-12-04-blankets.jpg",
  // },
];

/* ──────────────── DEMO DATA: shown only in development ──────────────── */

export const demoHisaab: HisaabEntry[] = [
  {
    id: "demo-1",
    date: "2026-10-28",
    kind: "in",
    cause: "general",
    title: { en: "Demo: UPI donations, week 1", hi: "डेमो: UPI दान, पहला हफ़्ता" },
    amount: 18500,
    demo: true,
  },
  {
    id: "demo-2",
    date: "2026-11-03",
    kind: "out",
    cause: "ann",
    title: { en: "Demo: khichdi drive", hi: "डेमो: खिचड़ी ड्राइव" },
    amount: 6000,
    quantity: 120,
    impact: "meals",
    billUrl: "#demo",
    demo: true,
  },
  {
    id: "demo-3",
    date: "2026-11-12",
    kind: "in",
    cause: "vastra",
    title: { en: "Demo: UPI donations for blankets", hi: "डेमो: कंबल के लिए UPI दान" },
    amount: 24000,
    demo: true,
  },
  {
    id: "demo-4",
    date: "2026-11-15",
    kind: "out",
    cause: "vastra",
    title: { en: "Demo: blankets bought", hi: "डेमो: कंबल खरीदे" },
    amount: 16000,
    quantity: 40,
    impact: "blankets",
    billUrl: "#demo",
    demo: true,
  },
  {
    id: "demo-5",
    date: "2026-11-22",
    kind: "out",
    cause: "vastra",
    title: { en: "Demo: socks and caps", hi: "डेमो: मोज़े और टोपियाँ" },
    amount: 3600,
    quantity: 30,
    impact: "clothes",
    billUrl: "#demo",
    demo: true,
  },
  {
    id: "demo-6",
    date: "2026-12-01",
    kind: "in",
    cause: "gau",
    title: { en: "Demo: UPI donations for fodder", hi: "डेमो: चारे के लिए UPI दान" },
    amount: 9000,
    demo: true,
  },
  {
    id: "demo-7",
    date: "2026-12-02",
    kind: "out",
    cause: "gau",
    title: { en: "Demo: green fodder", hi: "डेमो: हरा चारा" },
    amount: 4500,
    quantity: 30,
    impact: "cowDays",
    billUrl: "#demo",
    demo: true,
  },
  {
    id: "demo-8",
    date: "2026-12-06",
    kind: "out",
    cause: "ann",
    title: { en: "Demo: ration kits", hi: "डेमो: राशन किट" },
    amount: 7500,
    quantity: 10,
    impact: "meals",
    billUrl: "#demo",
    demo: true,
  },
];

export interface HisaabSummary {
  received: number;
  spent: number;
  balance: number;
  impact: Record<ImpactKey, number>;
  drives: number;
}

export function summarise(entries: HisaabEntry[]): HisaabSummary {
  const impact: Record<ImpactKey, number> = { meals: 0, blankets: 0, clothes: 0, cowDays: 0 };
  let received = 0;
  let spent = 0;
  let drives = 0;

  for (const entry of entries) {
    if (entry.kind === "in") {
      received += entry.amount;
    } else {
      spent += entry.amount;
      drives += 1;
      if (entry.impact && entry.quantity) impact[entry.impact] += entry.quantity;
    }
  }

  return { received, spent, balance: received - spent, impact, drives };
}
