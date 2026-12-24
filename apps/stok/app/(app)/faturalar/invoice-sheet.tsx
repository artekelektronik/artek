"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useForm, useFormContext, useWatch, type UseFormReturn } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { z } from "zod";
import { CheckCircle2, FileText, Sparkles, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@artek/ui/components/alert";
import { Badge } from "@artek/ui/components/badge";
import { Button } from "@artek/ui/components/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@artek/ui/components/empty";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@artek/ui/components/form";
import { Input } from "@artek/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@artek/ui/components/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@artek/ui/components/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@artek/ui/components/tabs";
import { Combobox } from "@/components/combobox";
import { toastResult } from "@/components/form-status";
import { cn } from "@artek/ui/lib/utils";
import { day, kdvRateLabel, pct, tl } from "@/lib/finance-calc";
import { QuickAddProduct } from "@/components/quick-add-product";
import { newCustomer, writtenCodes } from "@/lib/invoice-match";
import type { SmartMatch } from "@/lib/invoice-smart-match";
import { compact } from "@/lib/product-search";
import type { InvoiceReview } from "@/lib/invoices";
import { invoiceKind } from "@/lib/labels";
import { unitLabels } from "@/lib/quantity";
import { istanbulDate } from "@/lib/time";
import { confirmInvoiceAction, setInvoiceLokasyonAction, smartMatchAction } from "./actions";
import { AttachProforma } from "./attach-proforma";
import { DeleteInvoiceDialog } from "./invoice-delete";
import { InvoiceStatusBadge } from "./invoice-status";
import { pdfUrl } from "./invoice-table";
import { Materials, ModeField } from "./line-fields";
import { SalePayments } from "./sale-payments";
import { MaterialsCorrection } from "./materials-correction";
import { amount, componentsSchema, decimal, lineNet, modeFor, modeSchema, needsMaterials, notInCatalogue, productOption, scaledRecipe, suggestedFirst, toNumber, type Mode } from "./options";
import { useFatura } from "./use-fatura";

const formSchema = z
  .object({
    customerId: z.string().min(1, { error: "Müşteriyi seçin." }),
    lokasyonId: z.string(),
    materialsLokasyonId: z.string(),
    lines: z.array(
      z
        .object({
          productId: z.string().min(1, { error: "Ürünü seçin ya da “Katalogda yok” deyin." }),
          mode: modeSchema,
          quantity: amount("Miktar?"),
          unitPrice: amount("Fiyat?"),
          stockQuantity: z.string(),
          components: componentsSchema,
        })
        .refine((l) => l.mode !== "stok" || toNumber(l.stockQuantity) > 0, { path: ["stockQuantity"], error: "Miktarı girin." })
        .refine(...needsMaterials),
    ),
  })
  .refine((v) => v.lokasyonId || !v.lines.some((l) => l.mode === "stok"), { path: ["lokasyonId"], error: "Lokasyonu seçin." })
  .refine((v) => v.materialsLokasyonId || !v.lines.some((l) => l.mode === "uretim"), { path: ["materialsLokasyonId"], error: "Lokasyonu seçin." });
type FormValues = z.infer<typeof formSchema>;

// Sold before the Lokasyon's Açılış sayımı: the count already took it out of stock.
const soldBeforeOpening = (review: InvoiceReview, lokasyonId: string) => {
  const openedOn = review.lokasyon.find((l) => l.id === lokasyonId)?.openedOn;
  return Boolean(openedOn && review.issuedOn < openedOn);
};
// The chosen Lokasyon has no Açılış sayımı yet (Karaköy): the sale is recorded as its sale, but no stock is kept there to leave.
const awaitingOpening = (review: InvoiceReview, lokasyonId: string) => {
  const chosen = review.lokasyon.find((l) => l.id === lokasyonId);
  return Boolean(chosen && !chosen.openedOn);
};
// A starting choice is an opened Lokasyon; one awaiting its Açılış sayımı is picked by hand.
const lokasyonLike = (review: InvoiceReview, pattern: RegExp) => {
  const opened = review.lokasyon.filter((l) => l.openedOn);
  return (opened.find((l) => pattern.test(l.name)) ?? opened[0] ?? review.lokasyon[0])?.id ?? "";
};
const recipeFor = (review: InvoiceReview, productId: string, quantity: string) => scaledRecipe(review.recipes[productId], quantity);

// A stocked line starts as untouched where stock isn't kept yet, or when sold before the Lokasyon's Açılış sayımı.
function defaultMode(review: InvoiceReview, line: InvoiceReview["lines"][number], productId: string, lokasyonId: string): Mode {
  const mode = modeFor(productId, { recipes: review.recipes, builtToOrder: line.builtToOrder, isReturn: review.isReturn });
  return mode === "stok" && (awaitingOpening(review, lokasyonId) || soldBeforeOpening(review, lokasyonId)) ? "yok" : mode;
}

// What was chosen before (on confirm, or on a manual draft) wins over the defaults.
function savedMode(line: InvoiceReview["lines"][number], confirmed: boolean): Mode | null {
  if (line.components) return "uretim";
  if (line.stockQuantity) return "stok";
  return confirmed ? "yok" : null;
}

// Picking a line's Ürün also sets how it leaves stock and, for a built product, its reçete.
function applyProduct(form: Pick<UseFormReturn<FormValues>, "setValue" | "getValues">, review: InvoiceReview, index: number, value: string) {
  const line = review.lines[index];
  form.setValue(`lines.${index}.productId`, value, { shouldValidate: true });
  form.setValue(`lines.${index}.mode`, defaultMode(review, line, value, form.getValues("lokasyonId")));
  if (review.recipes[value]) form.setValue(`lines.${index}.components`, recipeFor(review, value, form.getValues(`lines.${index}.quantity`)));
}

// Claude fills what the rules left open, once per opening (not again on refresh); a field someone already chose is kept.
function useSmartMatch(review: InvoiceReview, enabled: boolean, form: UseFormReturn<FormValues>) {
  const wanted = enabled && (!review.customerMatch.customerId || review.lines.some((l) => !l.productId));
  const [state, setState] = useState<{ pending: boolean; match: SmartMatch | null }>({ pending: wanted, match: null });
  const asked = useRef(false);
  useEffect(() => {
    if (!wanted || asked.current) return;
    asked.current = true;
    smartMatchAction(review.id).then((match) => {
      setState({ pending: false, match });
      if (match?.customer && !form.getValues("customerId")) form.setValue("customerId", match.customer.choice, { shouldValidate: true });
      for (const hint of match?.lines ?? []) {
        const index = review.lines.findIndex((l) => l.seq === hint.seq);
        if (index >= 0 && hint.productId && !form.getValues(`lines.${index}.productId`)) applyProduct(form, review, index, hint.productId);
      }
    });
  }, [wanted, review, form]);
  return state;
}

export function InvoiceSheet({ review, canEdit }: { review: InvoiceReview | null; canEdit: boolean }) {
  const [, setFatura] = useFatura();
  const close = () => setFatura(null, { history: "replace" });
  return (
    <Sheet open={Boolean(review)} onOpenChange={(open) => !open && close()}>
      <SheetContent className="w-full gap-0 sm:w-1/2 sm:max-w-none">
        {review && <InvoiceReviewBody key={review.id} review={review} canEdit={canEdit} onDone={close} />}
      </SheetContent>
    </Sheet>
  );
}

function InvoiceReviewBody({ review, canEdit, onDone }: { review: InvoiceReview; canEdit: boolean; onDone: () => void }) {
  const confirmed = review.status === "onaylandi";
  const handTyped = review.manual && !review.proforma; // a manual invoice waiting for its PDF
  const kind = review.proforma ? "Proforma" : "Fatura";
  const editable = canEdit && !confirmed && !review.archivedAt && !handTyped;
  const [deleting, setDeleting] = useState(false);
  const lokasyonId = review.lokasyonId ?? review.defaultLokasyonId ?? lokasyonLike(review, /mağaza/i);

  const form = useForm<FormValues>({
    resolver: standardSchemaResolver(formSchema),
    defaultValues: {
      customerId: review.customerMatch.customerId ?? "",
      lokasyonId,
      materialsLokasyonId: review.materialsLokasyonId ?? lokasyonLike(review, /imalat/i),
      lines: review.lines.map((l) => {
        const productId = l.productId ?? (confirmed ? notInCatalogue : "");
        return {
          productId,
          mode: savedMode(l, confirmed) ?? defaultMode(review, l, productId, lokasyonId),
          quantity: decimal(l.quantity),
          unitPrice: decimal(l.unitPrice),
          stockQuantity: decimal(l.stockQuantity ?? l.quantity),
          components: l.components?.map((c) => ({ ...c, quantity: decimal(c.quantity) })) ?? (productId ? recipeFor(review, productId, l.quantity) : []),
        };
      }),
    },
    disabled: !editable,
  });
  const smart = useSmartMatch(review, editable, form);

  async function onSubmit(values: FormValues) {
    const result = await confirmInvoiceAction({
      id: review.id,
      customerId: values.customerId,
      lokasyonId: values.lokasyonId || null,
      materialsLokasyonId: values.materialsLokasyonId || null,
      lines: values.lines.map((l, i) => {
        const productId = l.productId === notInCatalogue ? null : l.productId;
        return {
          seq: review.lines[i].seq,
          productId,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          stockQuantity: productId && l.mode === "stok" ? l.stockQuantity : null,
          components: l.mode === "uretim" ? l.components : [],
        };
      }),
    });
    if (toastResult(result, `${kind} ${review.number} onaylandı.`)) onDone();
  }

  const productOptions = useMemo(() => review.products.map(productOption), [review.products]);
  const customerOptions = [
    ...(review.customerMatch.customerId
      ? []
      : [
          {
            value: newCustomer,
            label: `Yeni müşteri ekle: ${review.buyer.name} · ${review.buyer.taxId}`,
            selected: (
              <>
                <span className="truncate">{review.buyer.name}</span>
                <Badge variant="secondary" className="shrink-0">
                  Yeni müşteri
                </Badge>
              </>
            ),
          },
        ]),
    ...suggestedFirst(review.customers, review.customerMatch.suggestions, (c) => ({ value: c.id, label: `${c.name} · ${c.taxId}` })),
  ];

  return (
    <>
      <SheetHeader className="border-b">
        <div className="flex flex-wrap items-center gap-2 pr-8">
          <SheetTitle className="tabular-nums">
            {kind} {review.number}
          </SheetTitle>
          {review.archivedAt ? <Badge variant="outline">Arşivde</Badge> : <InvoiceStatusBadge status={review.status} />}
          <Badge variant="outline">{invoiceKind(review)}</Badge>
          {handTyped && <Badge variant="outline">Elle girildi</Badge>}
        </div>
        <SheetDescription className="tabular-nums">
          {day(review.issuedOn)} · {tl(Number(review.netAmount))} KDV hariç · KDV {tl(Number(review.totalAmount) - Number(review.netAmount))} ({kdvRateLabel(Number(review.netAmount), Number(review.totalAmount))}) ·{" "}
          {tl(Number(review.totalAmount))} KDV dahil
        </SheetDescription>
      </SheetHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <Tabs defaultValue="fatura" className="min-h-0 flex-1 gap-0">
            <TabsList className="mx-4 mt-3">
              <TabsTrigger value="fatura">Fatura</TabsTrigger>
              <TabsTrigger value="pdf">Orijinal PDF</TabsTrigger>
            </TabsList>

            <TabsContent value="fatura" className="flex flex-col gap-5 overflow-y-auto px-4 py-4">
              {canEdit && <AttachProforma review={review} />}
              {review.proforma && !confirmed && (
                <Alert>
                  <FileText />
                  <AlertDescription>Proforma. Ürünler teslim edilince onaylayın; stok o zaman düşer. e-Faturası gelince PDF’i yükleyip bu proformaya bağlayın.</AlertDescription>
                </Alert>
              )}
              {handTyped && (
                <Alert>
                  <FileText />
                  <AlertDescription>
                    Elle girilen fatura. Aynı numaralı ({review.number}) PDF yüklenince bilgiler PDF’ten gelir, seçtiğiniz ürünler kalır ve onaylanabilir.
                  </AlertDescription>
                </Alert>
              )}
              {confirmed && (
                <Alert>
                  <CheckCircle2 />
                  <AlertDescription>
                    <span>
                      {review.confirmedAtText} tarihinde {review.confirmedBy ?? "bir kullanıcı"} onayladı.{" "}
                      {review.stockDocumentId ? (
                        <>
                          Stok hareketleri{" "}
                          <Link href="/hareketler" className="underline underline-offset-4">
                            Hareketler
                          </Link>
                          ’de görünür.
                        </>
                      ) : (
                        "Stok değişmedi."
                      )}
                    </span>
                  </AlertDescription>
                </Alert>
              )}

              <section className="grid gap-x-6 gap-y-1 rounded-lg border p-3 text-sm sm:grid-cols-2">
                <p className="text-muted-foreground col-span-full text-xs font-medium">Faturadaki alıcı</p>
                <p className="font-medium">{review.buyer.name}</p>
                <p className="text-muted-foreground tabular-nums sm:text-right">
                  {review.buyer.taxIdType} {review.buyer.taxId}
                </p>
                <p className="text-muted-foreground">{[review.buyer.district, review.buyer.city].filter(Boolean).join(" / ") || "—"}</p>
                {!review.manual && (
                  <p className="text-muted-foreground truncate font-mono text-xs sm:text-right" title="ETTN">
                    {review.ettn}
                  </p>
                )}
              </section>

              {review.payable && <SalePayments review={review} canEdit={canEdit} today={istanbulDate(new Date())} />}

              <FormField
                control={form.control}
                name="customerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Müşteri</FormLabel>
                    <FormControl>
                      <Combobox ref={field.ref} options={customerOptions} value={field.value} onChange={field.onChange} disabled={field.disabled} placeholder="Müşteri ara" className="w-full" />
                    </FormControl>
                    {review.customerMatch.customerId ? (
                      <MatchNote badge={`${review.buyer.taxIdType} eşleşti`}>Faturadaki {review.buyer.taxIdType} ile kayıtlı müşteri.</MatchNote>
                    ) : editable && smart.pending ? (
                      <MatchNote badge="Claude">Eşleştiriyor…</MatchNote>
                    ) : editable && smart.match?.customer && field.value === smart.match.customer.choice ? (
                      <MatchNote badge="Claude">{smart.match.customer.why}</MatchNote>
                    ) : editable && field.value === newCustomer ? (
                      <MatchNote badge="Yeni müşteri">
                        Onaylayınca {review.buyer.name} {review.buyer.taxIdType} {review.buyer.taxId} ile Müşteriler’e eklenir.
                      </MatchNote>
                    ) : (
                      editable && (
                        <FormDescription className="text-amber-700 dark:text-amber-300">
                          Bu {review.buyer.taxIdType} ile kayıtlı müşteri yok.{" "}
                          {review.customerMatch.suggestions.length > 0
                            ? "Adı benzeyen firmalar listenin başında; hiçbiri değilse yeni müşteri olarak ekleyin."
                            : "Listeden seçin ya da yeni müşteri olarak ekleyin."}
                        </FormDescription>
                      )
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <LokasyonFields review={review} canEdit={canEdit} />

              <section className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-sm font-medium">Satırlar</h3>
                  <NetTotal />
                </div>
                {review.lines.length === 0 && <p className="text-muted-foreground text-sm">Faturada okunabilen satır yok.</p>}
                {review.lines.map((line, i) => (
                  <LineFields
                    key={line.seq}
                    index={i}
                    review={review}
                    productOptions={productOptions}
                    canCorrect={canEdit && confirmed && !review.isReturn && !review.archivedAt}
                    hint={smart.match?.lines.find((h) => h.seq === line.seq)}
                    hintPending={smart.pending}
                  />
                ))}
              </section>
            </TabsContent>

            <TabsContent value="pdf" className="flex min-h-0 flex-col gap-2 px-4 py-4">
              {review.hasFile ? (
                <>
                  <iframe src={`${pdfUrl(review.id)}#navpanes=0&view=Fit`} title={`Fatura ${review.number}`} className="min-h-[70vh] w-full flex-1 rounded-md border" />
                  <a href={pdfUrl(review.id)} target="_blank" rel="noreferrer" className="text-muted-foreground text-xs underline-offset-4 hover:underline">
                    {review.fileName} · yeni sekmede aç
                  </a>
                </>
              ) : (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <FileText />
                    </EmptyMedia>
                    <EmptyTitle>PDF yok</EmptyTitle>
                    <EmptyDescription>
                      {review.proforma
                        ? "Proforma; e-Faturası bağlanınca PDF’i burada görünür."
                        : review.manual
                        ? "Fatura elle girildi; PDF’i yüklenince burada görünür."
                        : `Bu fatura, PDF’ler saklanmaya başlamadan önce yüklendi. Aynı PDF’i (${review.fileName}) tekrar yüklerseniz buraya eklenir.`}
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </TabsContent>
          </Tabs>

          {canEdit && (
            <SheetFooter className="flex-row justify-between border-t">
              <Button type="button" variant="ghost" className="text-destructive" onClick={() => setDeleting(true)}>
                Sil
              </Button>
              {editable && (
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={onDone}>
                    Sonra
                  </Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Onaylanıyor…" : "Onayla"}
                  </Button>
                </div>
              )}
            </SheetFooter>
          )}
        </form>
      </Form>
      <DeleteInvoiceDialog invoice={review} open={deleting} onOpenChange={setDeleting} onDeleted={onDone} />
    </>
  );
}

function NetTotal() {
  const { control } = useFormContext<FormValues>();
  const lines = useWatch({ control, name: "lines" });
  return <p className="text-muted-foreground text-xs tabular-nums">KDV hariç {tl(lineNet(lines))}</p>;
}

const lokasyonLabel = (review: InvoiceReview) => (review.isReturn ? "Ürünlerin geri gireceği Lokasyon" : "Ürünlerin çıktığı Lokasyon");

function LokasyonFields({ review, canEdit }: { review: InvoiceReview; canEdit: boolean }) {
  const { control, getValues, setValue } = useFormContext<FormValues>();
  const [lokasyonId, lines] = useWatch({ control, name: ["lokasyonId", "lines"] });
  const chosen = review.lokasyon.find((l) => l.id === lokasyonId);
  // Materials leave only an opened Lokasyon; a sale may also be recorded on one awaiting its Açılış sayımı.
  const choices = (name: "lokasyonId" | "materialsLokasyonId") => (name === "lokasyonId" ? review.lokasyon : review.lokasyon.filter((l) => l.openedOn));
  // Another Lokasyon changes how each line leaves stock: nothing leaves one awaiting its Açılış sayımı.
  const changeLokasyon = (value: string) => {
    setValue("lokasyonId", value, { shouldValidate: true });
    getValues("lines").forEach((l, i) => {
      if (l.productId && l.productId !== notInCatalogue && l.mode !== "uretim") setValue(`lines.${i}.mode`, defaultMode(review, review.lines[i], l.productId, value));
    });
  };
  const select = (name: "lokasyonId" | "materialsLokasyonId", label: string, children?: React.ReactNode) => (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select value={field.value} onValueChange={name === "lokasyonId" ? changeLokasyon : field.onChange} disabled={field.disabled}>
            <FormControl>
              <SelectTrigger className="w-full sm:w-72">
                <SelectValue placeholder="Lokasyon seçin" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {choices(name).map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!field.disabled && children}
          <FormMessage />
        </FormItem>
      )}
    />
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {canEdit && review.canChangeLokasyon ? (
        <LokasyonCorrection review={review} />
      ) : (
        select(
          "lokasyonId",
          lokasyonLabel(review),
          chosen &&
            (!chosen.openedOn ? (
              <Alert className="mt-1">
                <TriangleAlert />
                <AlertDescription>
                  {chosen.name} açılış sayımı henüz yapılmadı: ürünler stoktan düşülmez, satış yine {chosen.name} satışı olarak kaydedilir.
                </AlertDescription>
              </Alert>
            ) : (
              review.issuedOn < chosen.openedOn && (
                <Alert className="mt-1">
                  <TriangleAlert />
                  <AlertDescription>
                    Bu fatura {chosen.name} açılış sayımından ({day(chosen.openedOn)}) önce kesilmiş; o satış sayımda zaten düşülmüş olabilir.
                  </AlertDescription>
                </Alert>
              )
            )),
        )
      )}
      {lines.some((l) => l.mode === "uretim") && select("materialsLokasyonId", "Malzemelerin çıktığı Lokasyon")}
    </div>
  );
}

// On a confirmed sale none of whose lines left stock: its Lokasyon, changed on the spot. Nothing in stock moves.
function LokasyonCorrection({ review }: { review: InvoiceReview }) {
  const router = useRouter();
  const [saving, start] = useTransition();
  const change = (value: string) =>
    start(async () => {
      if (toastResult(await setInvoiceLokasyonAction(review.id, value), "Lokasyon kaydedildi.")) router.refresh();
    });
  return (
    <FormItem>
      <FormLabel>{lokasyonLabel(review)}</FormLabel>
      <Select value={review.lokasyonId ?? ""} onValueChange={change} disabled={saving}>
        <SelectTrigger className="w-full sm:w-72">
          <SelectValue placeholder="Lokasyon seçin" />
        </SelectTrigger>
        <SelectContent>
          {review.lokasyon.map((l) => (
            <SelectItem key={l.id} value={l.id}>
              {l.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FormDescription>Ürünler stoktan düşülmediği için Lokasyon sonradan da değiştirilebilir; seçim hemen kaydedilir.</FormDescription>
    </FormItem>
  );
}

// A confirmed line's sale against what it cost: materials at the invoice day's rate, plus İşçilik for a built line.
function LineProfit({ amount, profit, built }: { amount: number; profit: NonNullable<InvoiceReview["lines"][number]["profit"]>; built: boolean }) {
  if ("missing" in profit) return <p className="text-muted-foreground text-xs">Kâr hesaplanamadı: {profit.missing.toLocaleLowerCase("tr")}.</p>;
  const cost = profit.cost + profit.labor;
  const gain = amount - cost;
  return (
    <p className="text-muted-foreground text-xs tabular-nums">
      {built ? "Malzeme" : "Maliyet"} {tl(profit.cost)}
      {profit.labor > 0 && <> · İşçilik {tl(profit.labor)}</>} · Kâr{" "}
      <span className={cn("font-medium", gain < 0 ? "text-destructive" : "text-foreground")}>{tl(gain)}</span>
      {cost > 0 && <> (maliyet üzerine {pct(gain / cost)})</>}
    </p>
  );
}

function LineFields({
  index,
  review,
  productOptions,
  canCorrect,
  hint,
  hintPending,
}: {
  index: number;
  review: InvoiceReview;
  productOptions: ReturnType<typeof productOption>[];
  canCorrect: boolean;
  hint?: SmartMatch["lines"][number];
  hintPending: boolean;
}) {
  const line = review.lines[index];
  const form = useFormContext<FormValues>();
  const { control } = form;
  const [productId, mode, quantity, unitPrice, lokasyonId] = useWatch({
    control,
    name: [`lines.${index}.productId`, `lines.${index}.mode`, `lines.${index}.quantity`, `lines.${index}.unitPrice`, "lokasyonId"],
  });
  const product = review.products.find((p) => p.id === productId);
  const options = useMemo(
    () => [{ value: notInCatalogue, label: "Katalogda yok (stoğa dokunma)" }, ...suggestedFirst(review.products, line.suggestions, productOption)],
    [line.suggestions, review.products],
  );
  const lineAmount = lineNet([{ quantity, unitPrice }]);
  const router = useRouter();
  // A code written on the line that the catalogue doesn't have yet, e.g. a new Özel trafo.
  const missingCode = writtenCodes(line.description).find((code) => !review.products.some((p) => compact(p.code) === compact(code)));
  // What "Ürün olarak ekle" starts with: Claude's reading of the line, else the code written on it.
  const category = line.builtToOrder ? "Özel trafo" : undefined;
  const newProduct = hint?.newProduct
    ? { code: hint.newProduct.code ?? missingCode, name: hint.newProduct.name, category: hint.newProduct.category ?? category }
    : missingCode && { code: missingCode, name: line.description.replace(/\(?\s*ART[\s-]*[^)\s]*\)?/iu, "").trim(), category };
  const pickProduct = (value: string) => applyProduct(form, review, index, value);

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-3">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 text-sm">
        <p className="pt-2 font-medium">
          <span className="text-muted-foreground mr-2 tabular-nums">{line.seq}.</span>
          {line.description}
        </p>
        <div className="flex items-start gap-1.5 tabular-nums">
          <AmountField name={`lines.${index}.quantity`} label="Miktar" />
          <span className="text-muted-foreground pt-2">{line.unit} ×</span>
          <AmountField name={`lines.${index}.unitPrice`} label="Birim fiyat" />
          <span className="text-muted-foreground pt-2">
            TL = <span className="text-foreground">{tl(lineAmount)}</span>
          </span>
        </div>
      </div>
      {line.profit && <LineProfit amount={Number(line.amount)} profit={line.profit} built={!!line.components?.length} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_11rem_8rem] sm:items-start">
        <FormField
          control={control}
          name={`lines.${index}.productId`}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">{line.seq}. satırın ürünü</FormLabel>
              <FormControl>
                <Combobox ref={field.ref} options={options} value={field.value} onChange={pickProduct} disabled={field.disabled} placeholder="Ürün ara" className="w-full" />
              </FormControl>
              {!field.disabled && (
                <>
                  {!field.value && line.suggestions.length > 0 && <FormDescription>Benzeyen ürünler listenin başında.</FormDescription>}
                  {field.value && field.value === line.productId && <MatchNote badge="Otomatik">Kurallarla eşleşti; kontrol edin.</MatchNote>}
                  {!field.value && hintPending && <MatchNote badge="Claude">Eşleştiriyor…</MatchNote>}
                  {hint && (field.value ? field.value === hint.productId : !hint.newProduct) && <MatchNote badge="Claude">{hint.why}</MatchNote>}
                </>
              )}
              {!field.disabled && !field.value && newProduct && (
                <div className="flex flex-col items-start gap-2">
                  {hint?.newProduct ? <MatchNote badge="Claude">{hint.why}</MatchNote> : <MatchNote badge="Katalogda yok">{missingCode} henüz ürün değil.</MatchNote>}
                  <QuickAddProduct
                    categories={[...new Set(review.products.map((p) => p.category))]}
                    defaults={{ ...newProduct, unit: "adet", isMaterial: false, isTradeGoods: true }}
                    trigger={
                      <Button type="button" variant="outline" size="sm">
                        Ürün olarak ekle
                      </Button>
                    }
                    onAdded={(p) => {
                      pickProduct(p.id);
                      router.refresh();
                    }}
                  />
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <ModeField index={index} isReturn={review.isReturn} disabled={!productId || productId === notInCatalogue} stockKept={!awaitingOpening(review, lokasyonId)} />
        {mode === "stok" && (
          <FormField
            control={control}
            name={`lines.${index}.stockQuantity`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Stok miktarı</FormLabel>
                <div className="flex items-center gap-2">
                  <FormControl>
                    <Input {...field} inputMode="decimal" className="tabular-nums" />
                  </FormControl>
                  <span className="text-muted-foreground text-xs">{product ? unitLabels[product.unit] : line.unit}</span>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>
      {mode === "uretim" && <Materials index={index} options={productOptions} />}
      {canCorrect && line.productId && !line.stockQuantity && (
        <MaterialsCorrection key={`${JSON.stringify(line.components)}:${line.laborHours}`} review={review} line={line} options={productOptions} />
      )}
    </div>
  );
}

function AmountField({ name, label }: { name: `lines.${number}.quantity` | `lines.${number}.unitPrice`; label: string }) {
  const { control } = useFormContext<FormValues>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="sr-only">{label}</FormLabel>
          <FormControl>
            <Input {...field} inputMode="decimal" className="h-8 w-24 text-right tabular-nums" />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// Where a picker's value came from, as a badge, with one line on why.
function MatchNote({ badge, children }: { badge: string; children: React.ReactNode }) {
  return (
    <FormDescription className="flex items-start gap-2">
      <Badge variant="outline" className="shrink-0">
        {badge === "Claude" && <Sparkles />}
        {badge}
      </Badge>
      <span>{children}</span>
    </FormDescription>
  );
}
