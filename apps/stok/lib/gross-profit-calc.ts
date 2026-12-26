// Brüt kâr per month from confirmed Fatura lines. Pure: prices and rates come in, so tests need no database or network.
import type { LineComponent } from "../db/schema";
import { costsTrackedFrom } from "./finance-calc";
import type { Currency } from "./stock-value";

export type SoldLine = {
  invoiceId: string;
  number: string;
  issuedOn: string;
  isReturn: boolean;
  description: string;
  productId: string | null;
  quantity: string;
  stockQuantity: string | null;
  amount: string;
  components: LineComponent[] | null;
};
export type PurchasePrice = { price: string; currency: Currency };
type Rates = { USD: number; EUR: number };
// A TL amount on a day in the screen's currency: itself, or USD at that day's rate.
export type Scale = (tl: number, day: string) => number;
const asTl: Scale = (v) => v;

export type MonthProfit = { month: string; sales: number; costedSales: number; cost: number; gross: number; uncostedSales: number };
export type Uncosted = { invoiceId: string; number: string; issuedOn: string; description: string; amount: number; reason: "Katalogda yok" | "Alış fiyatı yok" | "Kur yok" };

// What `quantity` of a product cost in TL on `date`, or why it can't be said.
function costOf(productId: string, quantity: string, date: string, prices: Map<string, PurchasePrice>, rateOn: (date: string) => Rates | null) {
  const p = prices.get(productId);
  if (!p) return "Alış fiyatı yok" as const;
  const rate = p.currency === "TRY" ? 1 : rateOn(date)?.[p.currency];
  return rate ? Number(quantity) * Number(p.price) * rate : ("Kur yok" as const);
}

// What a line cost in TL: a built line its materials, a stocked or linked one its Ürün; or why it can't be said.
export function lineCost(l: Pick<SoldLine, "issuedOn" | "productId" | "quantity" | "stockQuantity" | "components">, prices: Map<string, PurchasePrice>, rateOn: (date: string) => Rates | null) {
  const parts = l.components?.length
    ? l.components.map((c) => costOf(c.productId, c.quantity, l.issuedOn, prices, rateOn))
    : l.productId
      ? [costOf(l.productId, l.stockQuantity ?? l.quantity, l.issuedOn, prices, rateOn)]
      : ["Katalogda yok" as const];
  return parts.find((p) => typeof p === "string") ?? (parts as number[]).reduce((s, c) => s + c, 0);
}

// Unknown cost is listed (in TL), never counted as zero.
export function monthlyGrossProfit(lines: SoldLine[], prices: Map<string, PurchasePrice>, rateOn: (date: string) => Rates | null, scale: Scale = asTl) {
  const byMonth = new Map<string, MonthProfit>();
  const uncosted: Uncosted[] = [];
  for (const l of lines) {
    const month = l.issuedOn.slice(0, 7);
    const m = byMonth.get(month) ?? { month, sales: 0, costedSales: 0, cost: 0, gross: 0, uncostedSales: 0 };
    byMonth.set(month, m);
    const sign = l.isReturn ? -1 : 1;
    const amountTl = sign * Number(l.amount);
    const amount = scale(amountTl, l.issuedOn);
    m.sales += amount;

    const cost = lineCost(l, prices, rateOn);
    if (typeof cost === "string") {
      m.uncostedSales += amount;
      uncosted.push({ invoiceId: l.invoiceId, number: l.number, issuedOn: l.issuedOn, description: l.description, amount: amountTl, reason: cost });
      continue;
    }
    m.costedSales += amount;
    m.cost += scale(sign * cost, l.issuedOn);
  }
  const months = [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month)).map((m) => ({ ...m, gross: m.costedSales - m.cost }));
  return { months, uncosted };
}

export type MonthNet = MonthProfit & { expenses: number; expensesWithKdv: number; byCategory: Record<string, number>; net: number; incomplete: boolean };
type Spent = { spentOn: string; category: string; netAmount: string; totalAmount: string };

export const emptyMonth = (month: string): MonthNet => ({ month, sales: 0, costedSales: 0, cost: 0, gross: 0, uncostedSales: 0, expenses: 0, expensesWithKdv: 0, byCategory: {}, net: 0, incomplete: false });

// Satış → Brüt kâr → Giderler → Net per month and year, KDV hariç. A month with sales of unknown cost is incomplete.
export function monthlyNet(profits: MonthProfit[], expenses: Spent[], scale: Scale = asTl) {
  const byMonth = new Map<string, MonthNet>(profits.map((p) => [p.month, { ...emptyMonth(p.month), ...p }]));
  for (const e of expenses) {
    const month = e.spentOn.slice(0, 7);
    const m = byMonth.get(month) ?? emptyMonth(month);
    byMonth.set(month, m);
    const net = scale(Number(e.netAmount), e.spentOn);
    m.expenses += net;
    m.expensesWithKdv += scale(Number(e.totalAmount), e.spentOn);
    m.byCategory[e.category] = (m.byCategory[e.category] ?? 0) + net;
  }
  const months = [...byMonth.values()]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => ({ ...m, net: m.gross - m.expenses, incomplete: m.uncostedSales !== 0 }));
  const years = Object.entries(Object.groupBy(months, (m) => m.month.slice(0, 4))).map(([year, list]) => {
    const sum = (key: "sales" | "costedSales" | "gross" | "uncostedSales" | "expenses" | "expensesWithKdv" | "net") => list!.reduce((s, m) => s + m[key], 0);
    const byCategory: Record<string, number> = {};
    for (const m of list!) for (const [c, v] of Object.entries(m.byCategory)) byCategory[c] = (byCategory[c] ?? 0) + v;
    return { year, sales: sum("sales"), costedSales: sum("costedSales"), gross: sum("gross"), uncostedSales: sum("uncostedSales"), expenses: sum("expenses"), expensesWithKdv: sum("expensesWithKdv"), net: sum("net"), byCategory };
  });
  return { months, years };
}

// A month before costs were tracked keeps its sales and nothing else, so no Brüt kâr or Net is read into it.
export function salesOnlyBefore<M extends MonthNet>(months: M[], from = costsTrackedFrom) {
  return months.map((m) =>
    m.month < from ? { ...m, costedSales: 0, cost: 0, gross: 0, uncostedSales: 0, expenses: 0, expensesWithKdv: 0, byCategory: {}, net: 0, incomplete: false, salesOnly: true } : { ...m, salesOnly: false },
  );
}

export type HighlightLine = Pick<SoldLine, "amount" | "isReturn" | "productId" | "description"> & { productLabel: string; customer: string; lokasyon: string | null };
export type Highlight = { label: string; sales: number };

// The period's biggest sellers, buyers and Lokasyon by sales (an iade comes off), for a note on the Finans özet.
export function periodHighlights(lines: HighlightLine[], top = 3) {
  const rank = (key: (l: HighlightLine) => string | null) => {
    const sums = new Map<string, number>();
    for (const l of lines) {
      const k = key(l);
      if (k) sums.set(k, (sums.get(k) ?? 0) + (l.isReturn ? -1 : 1) * Number(l.amount));
    }
    return [...sums].map(([label, sales]) => ({ label, sales })).sort((a, b) => b.sales - a.sales).slice(0, top);
  };
  return {
    products: rank((l) => (l.productId ? l.productLabel : l.description)),
    customers: rank((l) => l.customer),
    lokasyon: rank((l) => l.lokasyon),
  };
}
