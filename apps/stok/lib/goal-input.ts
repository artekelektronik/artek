// What the Hedefler and Kredi forms may hold; the server and the forms check with the same rules. Pure, so the browser can import it.
import { z } from "zod";
import { decimalText } from "./decimal";

// TL amounts run to millions: "1.500.000" is read with dots as thousands, not as 1,5.
const thousands = (raw: string) => (/^\d{1,3}(\.\d{3})+$/.test(raw.trim()) ? raw.replaceAll(".", "") : raw);

// Empty is "no goal"; otherwise a number not below zero.
const optional = (error: string, tl = false) =>
  z
    .string()
    .default("")
    .transform((raw, ctx) => {
      if (!raw.trim()) return null;
      const value = decimalText(error).safeParse(tl ? thousands(raw) : raw);
      if (!value.success || value.data === "") ctx.addIssue({ code: "custom", message: error });
      return value.success ? value.data : null;
    });
const amount = (error: string) => z.string().transform(thousands).pipe(decimalText(error)).refine((v) => v === "" || v.split(".")[0].length <= 12, { error: "Tutar çok büyük." });

const goalFields = {
  revenue: optional("Ciro hedefini sayı olarak yazın.", true),
  coverage: optional("Gider karşılamayı sayı olarak yazın, örneğin 1,5."),
  growth: optional("Büyümeyi yüzde olarak yazın."),
  margin: optional("Marjı yüzde olarak yazın."),
  receivables: optional("Tahsilat sınırını sayı olarak yazın.", true),
  trafoUnits: optional("Trafo adedini sayı olarak yazın.").refine((v) => v === null || Number.isInteger(Number(v)), { error: "Trafo adedi tam sayı olmalı." }),
};

// One month's goals.
export const goalInput = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/, { error: "Ayı seçin." }), ...goalFields });

// A whole year at once: Ciro starts at `revenue` in Ocak and grows by `growth` % every month; the rest repeat.
export const yearGoalInput = z.object({ year: z.string().regex(/^\d{4}$/, { error: "Yılı seçin." }), ...goalFields });

export const loanInput = z.object({
  bank: z.string().trim().min(1, { error: "Bankayı yazın." }).max(100),
  description: z.string().trim().max(200).default(""),
  balance: amount("Kalan anaparayı sayı olarak yazın.").refine((v) => Number(v) > 0, { error: "Kalan anapara sıfırdan büyük olmalı." }),
  annualRate: decimalText("Faizi yüzde olarak yazın.").refine((v) => v !== "" && Number(v) <= 500, { error: "Faiz 0–500 arası olmalı." }),
  monthlyPayment: amount("Aylık taksiti sayı olarak yazın."),
  endsOn: z.union([z.iso.date(), z.literal("")]).default(""),
});

export type GoalInput = z.input<typeof goalInput>;
export type YearGoalInput = z.input<typeof yearGoalInput>;
export type LoanInput = z.input<typeof loanInput>;
