/**
 * The donation items and their price in rupees, used to work out the total on the server.
 * Keep in step with frontend/src/data/donations.ts: `npm test` fails when they differ.
 */
export const items: Record<string, { name: string; price: number }> = {
  meal: { name: "Hot meal", price: 50 },
  "ration-kit": { name: "Dry ration kit", price: 750 },
  aata: { name: "Aata (wheat flour)", price: 350 },
  blanket: { name: "Warm blanket", price: 400 },
  sweater: { name: "Sweater", price: 350 },
  coat: { name: "Coat or jacket", price: 700 },
  socks: { name: "Socks and cap set", price: 120 },
  fodder: { name: "Green fodder", price: 150 },
  "gunny-cover": { name: "Gunny-bag cover", price: 200 },
  care: { name: "Care and first aid", price: 300 },
};

export const MIN_AMOUNT = 10;
export const MAX_AMOUNT = 100000;
export const MAX_QTY = 500;

export function donationTotal(chosen: Record<string, number>, extra: number): number {
  return Object.entries(chosen).reduce((sum, [id, qty]) => sum + (items[id]?.price ?? 0) * qty, extra);
}
