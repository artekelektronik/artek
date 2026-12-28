import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  date,
  index,
  uniqueIndex,
  integer,
  numeric,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Better Auth core tables (user, session, account, verification).

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  // Deactivated users can't sign in; users are never deleted, so history keeps their name.
  deactivatedAt: timestamp("deactivated_at", { withTimezone: true }),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Login attempts per client, shared by every serverless instance.
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// Roles are fixed in code; which users hold them, and where they may act, is data.

export const role = pgEnum("role", ["admin", "muhendis", "magaza_sorumlusu", "depo_sorumlusu"]);

export const lokasyon = pgTable("lokasyon", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  // Set when the Açılış sayımı is approved; before that no other movement is recorded here.
  openedAt: timestamp("opened_at", { withTimezone: true }),
});

export const userRole = pgTable(
  "user_role",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: role("role").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);

export const userLokasyon = pgTable(
  "user_lokasyon",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lokasyonId: uuid("lokasyon_id")
      .notNull()
      .references(() => lokasyon.id),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lokasyonId] })],
);

// One unit per product, no conversions.

export const unit = pgEnum("unit", ["adet", "takim", "rulo", "kg", "metre"]);

type Datasheet = { label: string; url: string };

export const product = pgTable(
  "product",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    isTradeGoods: boolean("is_trade_goods").notNull(), // Ticari mal
    isMaterial: boolean("is_material").notNull(), // Malzeme
    unit: unit("unit").notNull(),
    showOnSite: boolean("show_on_site").notNull(),
    // Kritik seviye: company total below which an email warns; never blocks anything.
    minLevel: numeric("min_level", { precision: 14, scale: 3 }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    // Descriptive details; the Vitrin gets a subset (packages/catalog), never the supplier.
    productType: text("product_type"),
    subCategory: text("sub_category"),
    manufacturer: text("manufacturer"),
    manufacturerCode: text("manufacturer_code"),
    supplier: text("supplier"),
    supplierCountry: text("supplier_country"),
    description: text("description"),
    images: text("images").array().notNull().default(sql`'{}'::text[]`),
    datasheets: jsonb("datasheets").$type<Datasheet[]>().notNull().default([]),
    // The site record this was imported from, so the import can run again.
    importKey: text("import_key").unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("product_has_type", sql`${t.isTradeGoods} OR ${t.isMaterial}`)],
);

export const currency = pgEnum("currency", ["TRY", "USD", "EUR"]);

// Alış and Satış fiyatı per product, for the Finans panel only. Apart from product because every role reads product rows whole.
export const productPrice = pgTable("product_price", {
  productId: uuid("product_id")
    .primaryKey()
    .references(() => product.id),
  purchasePrice: numeric("purchase_price", { precision: 14, scale: 4 }),
  purchaseCurrency: currency("purchase_currency").notNull(),
  // Satış fiyatı per müşteri sınıfı, all in saleCurrency. salePrice is B (normal), the one stock value uses.
  salePriceA: numeric("sale_price_a", { precision: 14, scale: 4 }),
  salePrice: numeric("sale_price", { precision: 14, scale: 4 }),
  salePriceC: numeric("sale_price_c", { precision: 14, scale: 4 }),
  saleCurrency: currency("sale_currency").notNull(),
  updatedBy: text("updated_by")
    .notNull()
    .references(() => user.id),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Raf kodu: where a product sits inside a Lokasyon. Helps finding and counting; stock is never per shelf.
export const productShelf = pgTable(
  "product_shelf",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    lokasyonId: uuid("lokasyon_id")
      .notNull()
      .references(() => lokasyon.id),
    rafKodu: text("raf_kodu").notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.lokasyonId] })],
);

// Stock ledger. Balances change only through movements; movements are never edited or deleted.

const quantity = (name: string) => numeric(name, { precision: 14, scale: 3 });

export const documentKind = pgEnum("document_kind", [
  "mal_kabul",
  "stok_cikisi",
  "transfer_sevk",
  "transfer_teslim",
  "sayim",
  "acilis",
  "ters_kayit",
  "fatura", // a confirmed sales invoice: satış teslimatı, or stock back in for an İade
]);

export const movementType = pgEnum("movement_type", [
  "acilis",
  "mal_kabul",
  "transfer_sevk",
  "transfer_teslim",
  "transfer_kaybi",
  "satis_teslimati",
  "uretim_tuketimi",
  "fire",
  "sayim_duzeltmesi",
  "satis_iadesi",
]);

// One user action that produced movements: a mal kabul, a stock-out, a transfer step, an approved count.
export const stockDocument = pgTable("stock_document", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: documentKind("kind").notNull(),
  lokasyonId: uuid("lokasyon_id").references(() => lokasyon.id),
  supplier: text("supplier"),
  reference: text("reference"),
  reason: text("reason"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  // Sent with the form; a retry or double click with the same key records nothing new.
  idempotencyKey: text("idempotency_key").notNull().unique(),
});

export const stockMovement = pgTable(
  "stock_movement",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => stockDocument.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    // Null while the quantity is on the way in a Transfer: it belongs to neither Lokasyon.
    lokasyonId: uuid("lokasyon_id").references(() => lokasyon.id),
    transferId: uuid("transfer_id"),
    type: movementType("type").notNull(),
    quantity: quantity("quantity").notNull(), // signed: in > 0, out < 0
    unit: unit("unit").notNull(),
    reason: text("reason"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    reversesId: uuid("reverses_id").unique(),
  },
  (t) => [
    check("movement_not_zero", sql`${t.quantity} <> 0`),
    index("movement_product_idx").on(t.productId, t.createdAt),
    index("movement_lokasyon_idx").on(t.lokasyonId, t.createdAt),
  ],
);

// One pile per product per Lokasyon (ADR-0003). Available = physical − reserved, never below zero.
export const stock = pgTable(
  "stock",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    lokasyonId: uuid("lokasyon_id")
      .notNull()
      .references(() => lokasyon.id),
    physical: quantity("physical").notNull().default("0"),
    reserved: quantity("reserved").notNull().default("0"),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.lokasyonId] }),
    check("stock_available_not_negative", sql`${t.physical} >= ${t.reserved} AND ${t.reserved} >= 0`),
  ],
);

// Sevk takes stock out of the source; teslim alma books what arrived and closes any shortfall as a loss.

export const transferStatus = pgEnum("transfer_status", ["yolda", "teslim_alindi"]);
export const lossReason = pgEnum("loss_reason", ["kayip", "hasarli"]);

export const transfer = pgTable(
  "transfer",
  {
    id: uuid("id").primaryKey(),
    fromLokasyonId: uuid("from_lokasyon_id")
      .notNull()
      .references(() => lokasyon.id),
    toLokasyonId: uuid("to_lokasyon_id")
      .notNull()
      .references(() => lokasyon.id),
    status: transferStatus("status").notNull().default("yolda"),
    note: text("note"),
    sendDocumentId: uuid("send_document_id")
      .notNull()
      .references(() => stockDocument.id),
    sentBy: text("sent_by")
      .notNull()
      .references(() => user.id),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
    receiveDocumentId: uuid("receive_document_id").references(() => stockDocument.id),
    receivedBy: text("received_by").references(() => user.id),
    receivedAt: timestamp("received_at", { withTimezone: true }),
  },
  (t) => [check("transfer_between_two_lokasyon", sql`${t.fromLokasyonId} <> ${t.toLokasyonId}`)],
);

export const transferLine = pgTable(
  "transfer_line",
  {
    transferId: uuid("transfer_id")
      .notNull()
      .references(() => transfer.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    sent: quantity("sent").notNull(),
    received: quantity("received"),
    lost: quantity("lost"),
    lossReason: lossReason("loss_reason"),
  },
  (t) => [primaryKey({ columns: [t.transferId, t.productId] })],
);

// Sayım lines keep the balance at count time, so later movements don't skew the difference.

export const countKind = pgEnum("count_kind", ["sayim", "acilis"]);
export const countStatus = pgEnum("count_status", ["taslak", "onaylandi", "iptal"]);

export const stockCount = pgTable(
  "stock_count",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lokasyonId: uuid("lokasyon_id")
      .notNull()
      .references(() => lokasyon.id),
    kind: countKind("kind").notNull(),
    status: countStatus("status").notNull().default("taslak"),
    category: text("category"), // null: every active product
    // Stok girişi on an open Lokasyon: counted quantities add to the balance instead of replacing it.
    addsToStock: boolean("adds_to_stock").notNull().default(false),
    createdBy: text("created_by")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    approvedBy: text("approved_by").references(() => user.id),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    approveDocumentId: uuid("approve_document_id").references(() => stockDocument.id),
    cancelledBy: text("cancelled_by").references(() => user.id),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  // Each Lokasyon has exactly one approved Açılış sayımı.
  (t) => [
    uniqueIndex("one_opening_per_lokasyon")
      .on(t.lokasyonId)
      .where(sql`${t.kind} = 'acilis' AND ${t.status} = 'onaylandi'`),
  ],
);

export const stockCountLine = pgTable(
  "stock_count_line",
  {
    countId: uuid("count_id")
      .notNull()
      .references(() => stockCount.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    rafKodu: text("raf_kodu"), // copied when the session opens, to sort the sheet
    counted: quantity("counted"),
    balanceAtCount: quantity("balance_at_count"),
    countedAt: timestamp("counted_at", { withTimezone: true }),
    countedBy: text("counted_by").references(() => user.id),
  },
  (t) => [primaryKey({ columns: [t.countId, t.productId] })],
);

// Outbox written in the movement's transaction; a send failure never undoes stock, and the id is the idempotency key.

export const notificationStatus = pgEnum("notification_status", ["pending", "sent", "failed"]);

export const notification = pgTable(
  "notification",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(), // "kritik_seviye", "fatura_hatirlatma", "crm_takip"
    productId: uuid("product_id").references(() => product.id),
    documentId: uuid("document_id").references(() => stockDocument.id),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    recipients: text("recipients").array().notNull(),
    status: notificationStatus("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    lastError: text("last_error"),
    nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
  },
  (t) => [index("notification_due_idx").on(t.status, t.nextAttemptAt)],
);

// Which roles receive Kritik seviye warnings; changed by an admin.
export const notificationSetting = pgTable("notification_setting", {
  key: text("key").primaryKey(),
  roles: role("roles").array().notNull(),
});

// Every change to a user, their roles or their Lokasyon: who, when, and the state before and after.
export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").references(() => user.id), // null for the first-admin script
    targetUserId: text("target_user_id")
      .notNull()
      .references(() => user.id),
    action: text("action").notNull(), // e.g. "user.invite", "user.access", "user.deactivate"
    before: jsonb("before"),
    after: jsonb("after"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_log_target_idx").on(t.targetUserId, t.createdAt)],
);

// Sales invoices read from QNB Dijital Köprü PDFs. Artek issues invoices there; this app only reads them,
// for the Finans and Müşteri panels. Only admins given a panel permission (user_panel) see either.

// The owner's private panels. An admin role alone opens neither; each is granted per user.
export const panel = pgEnum("panel", ["musteri", "finans"]);
export const panelLevel = pgEnum("panel_level", ["gorur", "duzenler"]);

export const userPanel = pgTable(
  "user_panel",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    panel: panel("panel").notNull(),
    level: panelLevel("level").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.panel] })],
);

// Where a CRM follow-up stands; set by hand on the customer card.
export const customerStatus = pgEnum("customer_status", [
  "aranacak",
  "arandi",
  "ulasilamadi",
  "teklif_verildi",
  "siparis_geldi",
  "ilgilenmiyor",
  "kapandi", // the business closed; never suggested again
]);

// How the next follow-up is made; the morning assistant suggests a call or drafts an email accordingly.
export const followUpChannel = pgEnum("follow_up_channel", ["telefon", "eposta"]);

// One row per buyer, keyed by the VKN / TCKN on its invoices.
export const customer = pgTable("customer", {
  id: uuid("id").primaryKey().defaultRandom(),
  taxId: text("tax_id").notNull().unique(),
  taxIdType: text("tax_id_type").notNull(), // "VKN" (company) or "TCKN" (şahıs)
  name: text("name").notNull(),
  city: text("city").notNull().default(""),
  district: text("district").notNull().default(""),
  // Business contact routes from the company's own site or an official directory; never guessed.
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  about: text("about"),
  contactSource: text("contact_source"),
  status: customerStatus("status").notNull().default("aranacak"),
  nextFollowUpOn: date("next_follow_up_on", { mode: "string" }),
  followUpChannel: followUpChannel("follow_up_channel").notNull().default("telefon"),
  // Asked not to get emails ("istemiyorum"); the assistant never drafts one for them again.
  emailOptOutAt: timestamp("email_opt_out_at", { withTimezone: true }),
  // Hafıza: what the Müşteriler page asks for, one small question a day (ADR-0013).
  contactName: text("contact_name"), // the person we talk to at the firm
  leftReason: text("left_reason"), // why a firm stopped buying, from leftReasons or in their words
  gapAskedOn: date("gap_asked_on", { mode: "string" }), // last day the page asked about this firm; "Bilmiyorum" rests it a month
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    archivedAt: timestamp("archived_at", { withTimezone: true }), // archived: out of lists and totals, kept and restorable
    archivedBy: text("archived_by").references(() => user.id),
    archiveReason: text("archive_reason"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const customerNote = pgTable(
  "customer_note",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customer.id),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    body: text("body").notNull(),
    proposal: jsonb("proposal").$type<CardNoteProposal>(), // what the assistant read in the note, for a person to apply
    proposalDecidedAt: timestamp("proposal_decided_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("customer_note_customer_idx").on(t.customerId, t.createdAt)],
);

// The Müşteri fields a note can change, and that the change history records.
export type CustomerField = "name" | "phone" | "email" | "website" | "about" | "status" | "link";
export type CardNoteProposal = {
  changes: { field: Exclude<CustomerField, "link">; value: string }[];
  relatedFirm: string | null; // another firm the note names
  relation?: LinkType | null; // how this firm relates to it
  relatedFirmId?: string | null; // the Müşteri it matched, if exactly one; Uygula links them
  explanation: string;
};

// From → to: "satildi" A was sold to / taken over by B; "unvan_degisti" A carries on as B under a new VKN;
// "musterimizin_musterisi" A buys from B. The rest read the same both ways.
export const linkType = pgEnum("link_type", ["satildi", "unvan_degisti", "birlikte_calisiyor", "ayni_sahip", "musterimizin_musterisi", "diger"]);
export type LinkType = (typeof linkType.enumValues)[number];

// Links between firms, shown on both cards. Kept as from/to rows so a later map can walk them.
export const firmLink = pgTable(
  "firm_link",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fromId: uuid("from_id")
      .notNull()
      .references(() => customer.id),
    toId: uuid("to_id")
      .notNull()
      .references(() => customer.id),
    type: linkType("type").notNull(),
    note: text("note"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("firm_link_pair_idx").on(t.fromId, t.toId, t.type),
    index("firm_link_to_idx").on(t.toId),
    check("firm_link_not_self", sql`${t.fromId} <> ${t.toId}`),
  ],
);

export const changeSource = pgEnum("change_source", ["not", "fatura", "elle", "oneri"]);

// Every change to a Müşteri's name, contact routes or status: what it was, what it became, who and why.
export const customerChange = pgTable(
  "customer_change",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customer.id),
    field: text("field").$type<CustomerField>().notNull(),
    oldValue: text("old_value"),
    newValue: text("new_value"),
    source: changeSource("source").notNull(),
    noteId: uuid("note_id").references(() => customerNote.id), // the note it came from
    userId: text("user_id").references(() => user.id), // null when an invoice brought it
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("customer_change_customer_idx").on(t.customerId, t.createdAt)],
);

// The ETTN is unique per invoice in GİB, so uploading the same invoice twice adds nothing.
// An upload is a taslak that counts nowhere until confirmed (ADR 0006).
export const invoiceStatus = pgEnum("invoice_status", ["taslak", "onaylandi"]);
export type InvoiceBuyer = { name: string; taxId: string; taxIdType: "VKN" | "TCKN"; city: string; district: string; email: string | null };

export const invoice = pgTable(
  "invoice",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ettn: uuid("ettn").unique(), // null: typed by hand, waiting for its PDF (joined by number when it arrives)
    number: text("number").notNull(), // e-Fatura and e-Arşiv number in separate series
    issuedOn: date("issued_on", { mode: "string" }).notNull(),
    scenario: text("scenario").notNull(), // TEMELFATURA (e-Fatura) or EARSIVFATURA (e-Arşiv)
    type: text("type").notNull(), // SATIS, IADE, ISTISNA …; IADE is left out of sales
    status: invoiceStatus("status").notNull().default("taslak"),
    buyer: jsonb("buyer").$type<InvoiceBuyer>().notNull(), // as printed on the invoice
    // Set on upload when the buyer's VKN is already a Müşteri; otherwise chosen when confirming.
    customerId: uuid("customer_id").references(() => customer.id),
    netAmount: numeric("net_amount", { precision: 14, scale: 2 }).notNull(), // KDV hariç
    totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull(),
    fileName: text("file_name"),
    fileSha256: text("file_sha256"),
    // The PDF's text, so a better parser can re-read it; the PDF itself is in invoice_file.
    rawText: text("raw_text"),
    uploadedBy: text("uploaded_by")
      .notNull()
      .references(() => user.id),
    // Where the sale was made (or the return came back to). Its stock moved only if that Lokasyon was opened (ADR-0011).
    lokasyonId: uuid("lokasyon_id").references(() => lokasyon.id),
    materialsLokasyonId: uuid("materials_lokasyon_id").references(() => lokasyon.id), // where Özel trafo materials were used from
    stockDocumentId: uuid("stock_document_id").references(() => stockDocument.id), // null: no line moved stock
    // Documents posted when a confirmed invoice's materials were corrected later; their movements belong to it too.
    correctionDocumentIds: uuid("correction_document_ids").array().notNull().default(sql`'{}'::uuid[]`),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    confirmedBy: text("confirmed_by").references(() => user.id),
    archivedAt: timestamp("archived_at", { withTimezone: true }), // archived: out of lists and totals, kept and restorable
    archivedBy: text("archived_by").references(() => user.id),
    archiveReason: text("archive_reason"),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("invoice_issued_idx").on(t.issuedOn),
    index("invoice_customer_idx").on(t.customerId),
    check("invoice_confirmed_has_customer", sql`${t.status} = 'taslak' OR ${t.customerId} IS NOT NULL`),
  ],
);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

// Tahsilat: money a customer paid for one sale (a Fatura or Proforma), KDV dahil. See ADR-0008.
export const paymentMethod = pgEnum("payment_method", ["nakit", "havale", "kredi_karti", "cek_senet", "cari_hesap"]);
export const payment = pgTable(
  "payment",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => invoice.id, { onDelete: "cascade" }),
    paidOn: date("paid_on", { mode: "string" }).notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    method: paymentMethod("method").notNull(),
    note: text("note").notNull().default(""),
    createdBy: text("created_by")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payment_invoice_idx").on(t.invoiceId), check("payment_positive", sql`${t.amount} > 0`)],
);

// The uploaded PDF, apart from invoice so lists never load it.
export const invoiceFile = pgTable("invoice_file", {
  invoiceId: uuid("invoice_id")
    .primaryKey()
    .references(() => invoice.id),
  bytes: bytea("bytes").notNull(),
});

export const invoiceLine = pgTable(
  "invoice_line",
  {
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => invoice.id),
    seq: integer("seq").notNull(),
    description: text("description").notNull(), // as typed on the invoice
    productName: text("product_name").notNull(), // spelling-normalized, for grouping
    productGroup: text("product_group").notNull(),
    quantity: numeric("quantity", { precision: 14, scale: 3 }).notNull(),
    unit: text("unit").notNull(),
    unitPrice: numeric("unit_price", { precision: 14, scale: 4 }).notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    // Set on confirm: null product = not in the catalogue, null stockQuantity = not taken from stock.
    productId: uuid("product_id").references(() => product.id),
    stockQuantity: numeric("stock_quantity", { precision: 14, scale: 3 }),
    components: jsonb("components").$type<LineComponent[]>(), // set on confirm for a line built from materials
    laborHours: numeric("labor_hours", { precision: 10, scale: 2 }), // hours worked on a built line, when someone typed them
  },
  (t) => [primaryKey({ columns: [t.invoiceId, t.seq] })],
);
export type LineComponent = { productId: string; quantity: string };

// Reçete: what one unit of a built-to-order product uses; saved each time an invoice for it is confirmed.
export const productComponent = pgTable(
  "product_component",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    componentId: uuid("component_id")
      .notNull()
      .references(() => product.id),
    quantity: numeric("quantity", { precision: 14, scale: 3 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.componentId] })],
);

// İşçilik: what building one unit costs in labour, in TL. Used when pricing a trafo; wages themselves are Gider.
export const productLabor = pgTable("product_labor", {
  productId: uuid("product_id")
    .primaryKey()
    .references(() => product.id),
  // Either minutes of work per unit (priced at the Saat ücreti) or, from before that existed, a flat TL per unit.
  cost: numeric("cost", { precision: 14, scale: 4 }),
  minutes: numeric("minutes", { precision: 10, scale: 3 }),
  updatedBy: text("updated_by")
    .notNull()
    .references(() => user.id),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Company-wide numbers typed by an admin. saat_ucreti: what an hour of production work costs, in TL.
export const appSetting = pgTable("app_setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedBy: text("updated_by")
    .notNull()
    .references(() => user.id),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// What came of a Fiyat çalışması once it went to the customer: an order, or not.
export const quoteOutcome = pgEnum("quote_outcome", ["siparis", "olmadi"]);

// Fiyat çalışması: a saved price calculation for one job. Every trafo job is different, so it stands on its own:
// its materials and minutes are per unit, and it keeps whichever of kâr % or unit price was typed.
export const quote = pgTable("quote", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  customer: text("customer"),
  productId: uuid("product_id").references(() => product.id),
  quantity: numeric("quantity", { precision: 14, scale: 3 }).notNull(),
  materials: jsonb("materials").$type<LineComponent[]>().notNull(),
  laborMinutes: numeric("labor_minutes", { precision: 10, scale: 3 }),
  profitPct: numeric("profit_pct", { precision: 10, scale: 2 }),
  unitPrice: numeric("unit_price", { precision: 14, scale: 4 }),
  note: text("note"),
  sentOn: date("sent_on", { mode: "string" }), // the day the teklif went to the customer; null while it waits with us
  outcome: quoteOutcome("outcome"), // sipariş oldu / olmadı, marked from the Deste
  createdBy: text("created_by")
    .notNull()
    .references(() => user.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// The morning assistant's suggestions: call this customer and ask this, or send this email. Nothing goes out
// until a person approves it on the Bugün screen.
export const suggestionKind = pgEnum("suggestion_kind", ["arama", "eposta"]);

// What closing a suggestion with a reason does to the Müşteri: never again (closed down / not interested),
// suggest again after `days`, or just a note.
export const closeEffect = pgEnum("close_effect", ["kapandi", "ilgilenmiyor", "tekrar", "not"]);

// What came of an email or call, answered on Bugün a few working days later; "girilmedi" after asking three times.
export const suggestionOutcome = pgEnum("suggestion_outcome", ["cevap_geldi", "teklif", "siparis", "cevap_yok", "ilgilenmiyor", "girilmedi"]);

// Why a suggestion couldn't be done; people edit the list. Removed ones are archived, so old suggestions keep their label.
export const closeReason = pgTable(
  "close_reason",
  {
    id: text("id").primaryKey(), // the starting reasons have readable ids ("kapandi"); new ones a uuid
    label: text("label").notNull(),
    effect: closeEffect("effect").notNull(),
    days: integer("days"),
    sortOrder: integer("sort_order").notNull().default(0),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => [check("close_reason_days_check", sql`(${t.effect} = 'tekrar') = (${t.days} is not null) and (${t.days} is null or ${t.days} between 1 and 365)`)],
);

// What the assistant read in a free note, for a person to apply or reject.
export type NoteProposal = { effect: "kapandi" | "ilgilenmiyor" | "tekrar" | "not"; days: number | null; newName: string | null; explanation: string };
// "atlandi" is only on suggestions closed before every close needed a reason.
export const suggestionStatus = pgEnum("suggestion_status", [
  "bekliyor",
  "gonderildi",
  "yapildi",
  "atlandi",
  "basarisiz",
  "yapilamadi",
  "ertelendi",
  "onay_bekliyor",
]);

type Finding = { title: string; url: string; summary: string };
// One step of a suggestion's to-do list; who ticked it and when, so work done by someone else (or an agent) shows.
export type SuggestionStep = { text: string; doneAt: string | null; doneBy: string | null };

export const assistantSuggestion = pgTable(
  "assistant_suggestion",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customer.id),
    forDay: date("for_day", { mode: "string" }).notNull(), // Istanbul day it was prepared for
    kind: suggestionKind("kind").notNull(),
    reason: text("reason").notNull(), // why this customer today, in one sentence
    analysis: text("analysis").array().notNull().default(sql`'{}'::text[]`), // the same, as 3-5 points
    steps: jsonb("steps").$type<SuggestionStep[]>().notNull().default([]), // the to-do list
    talkingPoints: text("talking_points").array().notNull().default(sql`'{}'::text[]`), // what to ask on the call
    subject: text("subject"),
    body: text("body"),
    findings: jsonb("findings").$type<Finding[]>().notNull().default([]), // what it found online, with links
    status: suggestionStatus("status").notNull().default("bekliyor"),
    scheduled: boolean("scheduled").notNull().default(false), // a person set this Takip date; otherwise the assistant picked it
    doneOn: date("done_on", { mode: "string" }), // when the email went or the call was made
    closeReason: text("close_reason").references(() => closeReason.id), // why it couldn't be done
    closeNote: text("close_note"),
    proposal: jsonb("proposal").$type<NoteProposal>(), // what the assistant made of closeNote
    proposalDecidedAt: timestamp("proposal_decided_at", { withTimezone: true }),
    resultAskOn: date("result_ask_on", { mode: "string" }), // done ones: when Bugün asks "Sonuç ne oldu?"
    resultAsks: integer("result_asks").notNull().default(0), // how many times "Sonra sor" was pressed
    outcome: suggestionOutcome("outcome"),
    outcomeNote: text("outcome_note"),
    outcomeAt: timestamp("outcome_at", { withTimezone: true }),
    waitingFor: text("waiting_for"), // onay_bekliyor: what we wait for
    askAgainOn: date("ask_again_on", { mode: "string" }), // onay_bekliyor: when Bugün asks "Onaylandı mı?" again
    error: text("error"),
    model: text("model"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    refreshedAt: timestamp("refreshed_at", { withTimezone: true }), // rewritten with invoices uploaded after createdAt
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decidedBy: text("decided_by").references(() => user.id),
  },
  (t) => [uniqueIndex("assistant_suggestion_customer_day_idx").on(t.customerId, t.forDay), index("assistant_suggestion_day_idx").on(t.forDay)],
);

// Adaylar: firms we haven't invoiced yet, found by the sales routines or added by hand.
export const leadStatus = pgEnum("lead_status", ["yeni", "ulasildi", "gorusuluyor", "musteri_oldu", "ilgilenmiyor"]);
export type LeadSource = { report: string; at: string; links: { title: string; url: string; date?: string }[] };
export type LeadContact = { phone?: string; email?: string; form?: string; linkedin?: string };

export const lead = pgTable("lead", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  normName: text("norm_name").notNull().unique(), // lower-cased, without legal suffixes; how repeats are found
  website: text("website"),
  city: text("city"),
  sector: text("sector"),
  why: text("why"), // why it's interesting, from the latest report that named it
  contact: jsonb("contact").$type<LeadContact>().notNull().default({}),
  sources: jsonb("sources").$type<LeadSource[]>().notNull().default([]),
  taxId: text("tax_id"), // VKN if known; the first invoice with it links the lead to its Müşteri
  status: leadStatus("status").notNull().default("yeni"),
  customerId: uuid("customer_id").references(() => customer.id),
  seenCount: integer("seen_count").notNull().default(1),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    siteResearch: jsonb("site_research").$type<LeadResearch>(), // read from its own site ("Linkle ekle")
    deepResearch: jsonb("deep_research").$type<LeadResearch>(), // site plus recent news, on request
    archivedAt: timestamp("archived_at", { withTimezone: true }), // archived: out of lists and totals, kept and restorable
    archivedBy: text("archived_by").references(() => user.id),
    archiveReason: text("archive_reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const leadEventKind = pgEnum("lead_event_kind", ["eklendi", "gorundu", "durum", "not", "musteri"]);

// Everything that happened to an Aday, with who and when; a null user is a routine or an invoice.
export const leadEvent = pgTable(
  "lead_event",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => lead.id),
    kind: leadEventKind("kind").notNull(),
    text: text("text").notNull(),
    userId: text("user_id").references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("lead_event_lead_idx").on(t.leadId, t.createdAt)],
);

// Talepler: quote requests visitors send from the ferritnuve.com form. One row per request, even from the same
// person or from an existing Müşteri; nothing here is matched to a firm.
export const requestStatus = pgEnum("request_status", ["yeni", "yanitlandi", "kapandi"]);

export const quoteRequest = pgTable(
  "quote_request",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(), // person or firm, as typed
    contact: text("contact").notNull(), // email or phone, as typed
    message: text("message").notNull(),
    subject: text("subject"), // the product or guide the form was opened from
    productCode: text("product_code"),
    pageUrl: text("page_url"),
    locale: text("locale").notNull().default("tr"),
    photoUrl: text("photo_url"),
    channel: text("channel").notNull().default("form"), // how it reached us: form, telefon, whatsapp or eposta
    source: text("source"), // the customer's answer to "Bize nereden ulaştınız?"; null until someone asks
    status: requestStatus("status").notNull().default("yeni"),
    statusBy: text("status_by").references(() => user.id),
    statusAt: timestamp("status_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("quote_request_created_idx").on(t.createdAt)],
);

// Deste: the day's cards on Satış · Genel bakış. Each card is one thing to do today, dealt by the server in a fixed
// order (talep, teklif, tekrar alım, geri kazan, sessiz, aday) and closed by one press. Writing (e-posta) falls to the
// "yazi" owner, calling to "telefon". A card never sends anything itself: Gönder opens the text in the person's mail app.
export const deckKind = pgEnum("deck_kind", ["talep", "teklif", "tekrar_alim", "geri_kazan", "sessiz", "aday"]);
export const deckOwner = pgEnum("deck_owner", ["yazi", "telefon"]);
export const deckStatus = pgEnum("deck_status", ["bekliyor", "gonderildi", "arandi", "sonra", "atlandi"]);
export type DeckCheck = { label: string; ok: boolean; note?: string };

export const deckCard = pgTable(
  "deck_card",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    forDay: date("for_day", { mode: "string" }).notNull(), // Istanbul day it was dealt
    kind: deckKind("kind").notNull(),
    owner: deckOwner("owner").notNull(),
    refId: text("ref_id").notNull(), // the quote_request, quote, customer or lead it is about
    customerId: uuid("customer_id").references(() => customer.id), // set when the card is about a Müşteri; results are counted by it
    title: text("title").notNull(),
    name: text("name").notNull(), // the firm or person, as shown on the card
    why: text("why").notNull(), // one or two sentences from our data
    to: text("to"), // e-mail address or phone number the card is addressed to
    subject: text("subject"),
    body: text("body"),
    checks: jsonb("checks").$type<DeckCheck[]>().notNull().default([]),
    minutes: integer("minutes").notNull().default(2),
    status: deckStatus("status").notNull().default("bekliyor"),
    skipReason: text("skip_reason"), // atlandi: ilgisiz, zaten_yapildi, yanlis_firma
    callOutcome: suggestionOutcome("call_outcome"), // arandi: cevap_geldi, cevap_yok, ilgilenmiyor
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decidedBy: text("decided_by").references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("deck_card_ref_day_idx").on(t.kind, t.refId, t.forDay), index("deck_card_day_idx").on(t.forDay), index("deck_card_status_idx").on(t.status)],
);

// Finans destesi: the money cards on Finans · Genel bakış, dealt by the server in a fixed order (ay kapanışı, gidişat,
// tahsilat, kur, büyük fatura) and closed with one press. Nothing goes out by itself: Gönder opens the mail app.
export const financeKind = pgEnum("finance_kind", ["ay_kapanisi", "gidisat", "tahsilat", "kur", "buyuk_fatura"]);
export const financeStatus = pgEnum("finance_status", ["bekliyor", "gonderildi", "yapildi", "sonra", "atlandi"]);
// What an ay kapanışı card proposes for the new month; saved to monthly_goal only when the person presses Hedefi kaydet.
export type GoalProposal = { month: string; revenue: number; coverage: number; margin: number; trafoUnits: number | null; why: string[] };
export type FinanceCardData = {
  amount?: number; // tahsilat: what is owed, KDV dahil; buyuk_fatura: the invoice's net
  invoiceNumber?: string;
  proposal?: GoalProposal;
  sentences?: string[]; // ay_kapanisi: last month in sentences; gidisat: the steps
  products?: { code: string; name: string; salePrice: number; costNow: number; suggested: number }[]; // kur: TL sale price against today's cost
  rateChange?: { currency: "USD" | "EUR"; from: number; to: number; since: string };
};

export const financeCard = pgTable(
  "finance_card",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    forDay: date("for_day", { mode: "string" }).notNull(), // Istanbul day it was dealt
    kind: financeKind("kind").notNull(),
    refId: text("ref_id").notNull(), // the invoice, month or week it is about
    customerId: uuid("customer_id").references(() => customer.id),
    title: text("title").notNull(),
    name: text("name").notNull(), // the firm, month or currency, as shown on the card
    why: text("why").notNull(), // one or two sentences from our data, with the "neden"
    to: text("to"), // e-mail address a tahsilat card is addressed to
    subject: text("subject"),
    body: text("body"),
    checks: jsonb("checks").$type<DeckCheck[]>().notNull().default([]),
    data: jsonb("data").$type<FinanceCardData>().notNull().default({}),
    minutes: integer("minutes").notNull().default(2),
    status: financeStatus("status").notNull().default("bekliyor"),
    outcome: text("outcome"), // yapildi: odendi, hedef, okundu, fiyatlar; atlandi: the reason
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decidedBy: text("decided_by").references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("finance_card_ref_day_idx").on(t.kind, t.refId, t.forDay), index("finance_card_day_idx").on(t.forDay), index("finance_card_status_idx").on(t.status)],
);

// One append-only log of what happened to Faturalar, Müşteriler, Adaylar, Ürünler and Fiyatlar, for the İşlem geçmişi page. Field-level
// changes of a Müşteri stay in customer_change; a row here only summarises them.
export const activityEntity = pgEnum("activity_entity", ["fatura", "musteri", "aday", "urun", "fiyat", "gider", "talep", "firsat"]);
export const activityAction = pgEnum("activity_action", ["eklendi", "duzenlendi", "arsivlendi", "geri_alindi", "musteri_oldu", "onaylandi", "silindi"]);

export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entity: activityEntity("entity").notNull(),
    entityId: uuid("entity_id").notNull(),
    label: text("label").notNull(), // readable name at the time, e.g. invoice number and customer
    action: activityAction("action").notNull(),
    detail: text("detail"),
    userId: text("user_id").references(() => user.id),
    via: text("via"), // who acted when there is no user: "rutin" or "fatura"
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_log_created_idx").on(t.createdAt), index("activity_log_entity_idx").on(t.entity, t.entityId)],
);

// What the assistant read about an Aday: from its own site when it was added by link, and from the deeper
// "Site + haber taraması" when someone asked for it.
export type LeadResearch = {
  summary: string; // what the firm makes, in a sentence or two
  points: string[]; // why it matters for Artek, a few short points
  productLines: string[]; // Artek product lines that likely fit
  sources: { title: string; url: string; date?: string; summary?: string }[];
  at: string; // ISO time it ran
  seconds: number;
  model: string;
};

// One message of a person's chat with the assistant on Bugün; private to that person, grouped by Istanbul day.
export type FollowUpProposal = { customerId: string; name: string; kind: "arama" | "eposta"; on: string; why: string };
// A Fatura or Proforma the assistant filled in from the chat; it opens the Faturalar sheet, nothing is saved until Kaydet.
export type InvoiceDraft = {
  mode: "fatura" | "proforma";
  customerId: string | null; // null: a new Müşteri, from buyerName / buyerTaxId
  buyerName: string;
  buyerTaxId: string;
  issuedOn: string;
  kdvRate: string;
  pricesIncludeKdv: boolean;
  lines: { description: string; quantity: string; unit: string; unitPrice: string; productId: string | null }[];
};
// A new Ürün the assistant filled in; it opens the Ürünler sheet.
export type ProductDraft = { code: string; name: string; category: string; unit: "adet" | "takim" | "rulo" | "kg" | "metre"; isTradeGoods: boolean; isMaterial: boolean; description: string | null };
// Buttons under an answer: Takiplere ekle (no `type`, as saved before), a filled form, or a link to a screen.
export type ChatProposal = FollowUpProposal | { type: "fatura"; title: string; draft: InvoiceDraft } | { type: "urun"; title: string; draft: ProductDraft } | { type: "sayfa"; href: string; label: string };
export const chatRole = pgEnum("chat_role", ["user", "assistant"]);

export const chatMessage = pgTable(
  "chat_message",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    day: date("day", { mode: "string" }).notNull(),
    role: chatRole("role").notNull(),
    text: text("text").notNull(),
    proposals: jsonb("proposals").$type<ChatProposal[]>().notNull().default([]), // buttons under an answer
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("chat_message_user_day_idx").on(t.userId, t.day)],
);

// A Gider that repeats every month (kira, maaş …) on its start date's day, or the month's last; filled up to today.
export const expenseRecurrence = pgTable("expense_recurrence", {
  id: uuid("id").primaryKey().defaultRandom(),
  category: text("category").notNull(),
  description: text("description").notNull().default(""),
  party: text("party"),
  netAmount: numeric("net_amount", { precision: 14, scale: 2 }).notNull(),
  kdvRate: numeric("kdv_rate", { precision: 5, scale: 2 }).notNull(),
  totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull(),
  startsOn: date("starts_on", { mode: "string" }).notNull(),
  endsOn: date("ends_on", { mode: "string" }), // the last day an entry may fall on
  filledThrough: text("filled_through").notNull(), // YYYY-MM of the last month made, so a deleted month isn't made again
  createdBy: text("created_by")
    .notNull()
    .references(() => user.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Gider: an expense Artek pays (kira, maaş, a supplier's invoice …), for the Finans paneli only. Not a Fatura, which is a sale.
export const expense = pgTable(
  "expense",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    spentOn: date("spent_on", { mode: "string" }).notNull(),
    category: text("category").notNull(),
    description: text("description").notNull().default(""),
    party: text("party"), // who was paid
    netAmount: numeric("net_amount", { precision: 14, scale: 2 }).notNull(), // KDV hariç
    kdvRate: numeric("kdv_rate", { precision: 5, scale: 2 }).notNull(), // as typed, so a re-save keeps the same KDV dahil
    totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull(), // KDV dahil
    fileName: text("file_name"), // the attached receipt, if any
    recurrenceId: uuid("recurrence_id").references(() => expenseRecurrence.id), // made by a monthly repeat
    createdBy: text("created_by")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("expense_spent_idx").on(t.spentOn)],
);

// The receipt photo or PDF, apart from expense so lists never load it.
export const expenseFile = pgTable("expense_file", {
  expenseId: uuid("expense_id")
    .primaryKey()
    .references(() => expense.id, { onDelete: "cascade" }),
  contentType: text("content_type").notNull(),
  bytes: bytea("bytes").notNull(),
});

// TCMB döviz satış rates by date, fetched once from TCMB's archive; a day without a bulletin keeps the previous one.
export const exchangeRate = pgTable("exchange_rate", {
  date: date("date", { mode: "string" }).primaryKey(),
  usd: numeric("usd", { precision: 12, scale: 4 }).notNull(),
  eur: numeric("eur", { precision: 12, scale: 4 }).notNull(),
  bulletinOn: date("bulletin_on", { mode: "string" }).notNull(), // the bulletin it came from
});

// Hedefler: one month's goals, set in Finans. An empty field is no goal for that metric.
export const monthlyGoal = pgTable("monthly_goal", {
  month: text("month").primaryKey(), // YYYY-MM
  revenue: numeric("revenue", { precision: 14, scale: 2 }), // Ciro, TL KDV hariç
  coverage: numeric("coverage", { precision: 5, scale: 2 }), // Ciro ÷ Gider, e.g. 1.5
  growth: numeric("growth", { precision: 6, scale: 2 }), // % Ciro over the month before
  margin: numeric("margin", { precision: 5, scale: 2 }), // % Brüt kâr of confirmed sales
  receivables: numeric("receivables", { precision: 14, scale: 2 }), // the most Bekleyen tahsilat, TL
  trafoUnits: integer("trafo_units"), // Özel trafo sold
  updatedBy: text("updated_by")
    .notNull()
    .references(() => user.id),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Kredi: a bank loan Artek pays off; its balance is kept up to date by hand.
export const loan = pgTable("loan", {
  id: uuid("id").primaryKey().defaultRandom(),
  bank: text("bank").notNull(),
  description: text("description").notNull().default(""),
  balance: numeric("balance", { precision: 14, scale: 2 }).notNull(), // kalan anapara, TL
  annualRate: numeric("annual_rate", { precision: 6, scale: 2 }).notNull(), // yıllık faiz, %
  monthlyPayment: numeric("monthly_payment", { precision: 14, scale: 2 }).notNull(),
  endsOn: date("ends_on", { mode: "string" }),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  createdBy: text("created_by")
    .notNull()
    .references(() => user.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Ürün fırsatları: which firm to talk to about which product, and what happened. A campaign is one product, one product
// group, or one Özel yapım line (a trafo or bobin wound to order, "ozel:trafo" / "ozel:bobin" in groupKey) in one market;
// an opportunity is one Aday inside it. Scanning never writes; the first draft, plan or contact does.
export const campaignKind = pgEnum("campaign_kind", ["urun", "grup", "ozel"]);
export const stockCheckStates = ["teyit_bekliyor", "kontrol_edildi", "stok_yok", "rezerve", "kod_uyusmuyor"] as const;
export type StockCheckState = (typeof stockCheckStates)[number];
// A person's note about whether the stock fits; it never changes the ledger.
export type StockCheckNote = { state: StockCheckState; note: string; by: string | null; at: string };

export const salesCampaign = pgTable(
  "sales_campaign",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(), // the product or group name when it was opened
    kind: campaignKind("kind").notNull(),
    productId: uuid("product_id").references(() => product.id), // never changed once an opportunity exists; another SKU is another campaign
    groupKey: text("group_key"), // product.category for a group campaign; "ozel:trafo" or "ozel:bobin" for Özel yapım
    market: text("market").notNull().default("Türkiye"),
    stockNote: jsonb("stock_note").$type<StockCheckNote>(),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("sales_campaign_product_market_idx").on(t.productId, t.market).where(sql`${t.productId} is not null`),
    uniqueIndex("sales_campaign_group_market_idx").on(t.groupKey, t.market).where(sql`${t.groupKey} is not null`),
    check(
      "sales_campaign_target",
      sql`(${t.kind} = 'urun' AND ${t.productId} IS NOT NULL AND ${t.groupKey} IS NULL) OR (${t.kind} IN ('grup', 'ozel') AND ${t.groupKey} IS NOT NULL AND ${t.productId} IS NULL)`,
    ),
  ],
);

// İncele → Taslak → Takip → Kapalı. A row exists only once someone wrote something about the firm for this campaign.
export const opportunityStage = pgEnum("opportunity_stage", ["incele", "taslak", "takip", "kapali"]);
export type OpportunityLink = { title: string; url: string; date?: string };

export const leadOpportunity = pgTable(
  "lead_opportunity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => salesCampaign.id),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => lead.id),
    rank: integer("rank").notNull().default(0), // position in the report that brought it, 0 for a live match
    signal: text("signal").notNull(), // fazla_stok, ayni_kod, filtre, komponent, cihaz, kod, olcu, seri, aile, uyusmazlik, elle, aday
    question: text("question").notNull().default(""), // the first question to ask
    stage: opportunityStage("stage").notNull().default("incele"),
    // The last real contact: what was said, when it really happened and over which channel. A plan never touches these.
    lastOutcome: text("last_outcome"),
    lastContactAt: timestamp("last_contact_at", { withTimezone: true }),
    lastContactChannel: text("last_contact_channel"),
    followUpOn: date("follow_up_on", { mode: "string" }),
    planNote: text("plan_note"),
    closeReason: text("close_reason"),
    closedByRestriction: boolean("closed_by_restriction").notNull().default(false), // closed because the firm became a Rakip
    // The e-mail draft. Approval is of one version only: any edit bumps draftVersion and the approval no longer matches.
    subject: text("subject"),
    draftBody: text("draft_body"),
    approvedRecipient: text("approved_recipient"),
    draftVersion: integer("draft_version").notNull().default(0),
    approvedVersion: integer("approved_version"),
    approvedBy: text("approved_by").references(() => user.id),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    version: integer("version").notNull().default(1), // bumped on every write; a stale client is refused
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: text("updated_by").references(() => user.id),
  },
  (t) => [
    uniqueIndex("lead_opportunity_campaign_lead_idx").on(t.campaignId, t.leadId),
    index("lead_opportunity_stage_idx").on(t.campaignId, t.stage, t.followUpOn),
    index("lead_opportunity_lead_idx").on(t.leadId),
  ],
);

// Why a firm is in a campaign: one row per report line or hand-typed line. The report's own date, when it was loaded
// here and when a person checked it are three different things.
export const opportunitySource = pgTable(
  "opportunity_source",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => leadOpportunity.id),
    kind: text("kind").notNull(), // rapor or elle
    report: text("report").notNull(),
    reportDate: date("report_date", { mode: "string" }),
    sourceKey: text("source_key").notNull(), // stable per report line, so loading the same file twice adds nothing
    rank: integer("rank").notNull().default(0),
    why: text("why").notNull(),
    question: text("question"),
    signal: text("signal"),
    links: jsonb("links").$type<OpportunityLink[]>().notNull().default([]),
    addedBy: text("added_by").references(() => user.id),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("opportunity_source_key_idx").on(t.opportunityId, t.sourceKey)],
);

// Everything done on an opportunity, append-only. A plan carries no contactAt; a contact carries the real time it happened.
export const opportunityEvent = pgTable(
  "opportunity_event",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => leadOpportunity.id),
    userId: text("user_id").references(() => user.id),
    requestId: text("request_id").notNull(), // the client's id for this click; the same id twice writes once
    action: text("action").notNull(), // taslak, onay, onay_kalkti, gorusme, plan, kapandi, engel, engel_kalkti, yeniden_acildi, gmail_beyani
    fromStage: opportunityStage("from_stage"),
    toStage: opportunityStage("to_stage"),
    version: integer("version"),
    channel: text("channel"), // telefon, eposta, whatsapp, yuz_yuze
    outcome: text("outcome"),
    contactAt: timestamp("contact_at", { withTimezone: true }),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
    recordSource: text("record_source").notNull().default("kullanici"), // kullanici, kullanici_beyani or sistem
    followUpOn: date("follow_up_on", { mode: "string" }),
    note: text("note"),
  },
  (t) => [uniqueIndex("opportunity_event_request_idx").on(t.opportunityId, t.requestId), index("opportunity_event_opportunity_idx").on(t.opportunityId, t.recordedAt)],
);

// Rakip · Bilgi paylaşma: Artek's own decision never to share product information with this firm, whatever the product.
// Keyed by the firm's cleaned name (and its domain when known), so an Aday and the Müşteri it became share one decision.
// Marking and lifting are separate audit rows; the firm's own opt-out stays in its own fields.
export const firmRestriction = pgTable(
  "firm_restriction",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    normName: text("norm_name").notNull(),
    domain: text("domain"), // host without www, lower-case
    leadId: uuid("lead_id").references(() => lead.id),
    customerId: uuid("customer_id").references(() => customer.id),
    active: boolean("active").notNull().default(true),
    reason: text("reason").notNull().default("Rakip · Bilgi paylaşma"),
    markedBy: text("marked_by").references(() => user.id),
    markedAt: timestamp("marked_at", { withTimezone: true }).notNull().defaultNow(),
    liftedBy: text("lifted_by").references(() => user.id),
    liftedAt: timestamp("lifted_at", { withTimezone: true }),
    version: integer("version").notNull().default(1),
  },
  (t) => [uniqueIndex("firm_restriction_active_idx").on(t.normName).where(sql`${t.active}`), index("firm_restriction_domain_idx").on(t.domain)],
);

// Stok destesi: every morning Stok · Genel bakış deals a few cards from the stock itself, in a fixed order (alım, Karaköy
// transfer, ölü stok, radar, ders), each closed with one press. A card changes stock only when the press says so: Alım
// listesine ekle writes a list row, Transferi onayla posts the sevk, Fiyatı düşür saves the price; nothing leaves Artek.
export const stockDeckKind = pgEnum("stock_deck_kind", ["alim", "transfer", "olu_stok", "radar", "ders"]);
export const stockDeckStatus = pgEnum("stock_deck_status", ["bekliyor", "yapildi", "sonra", "atlandi"]);
export type RadarSource = { title: string; url: string };
// What each kind of card carries beyond its sentences; the pure rules in lib/stok-deck-calc.ts fill it.
export type StockDeckDetails = {
  unit?: string;
  total?: number; // company stock now
  dailyRate?: number; // units a day over the last 90 days
  daysLeft?: number | null; // null: nothing went out in 90 days
  suggested?: number; // alım: units to order; transfer: units to send
  supplier?: string | null;
  minLevel?: number | null;
  lastPurchase?: { on: string; quantity: number } | null;
  fromLokasyonId?: string; // transfer: the depo
  toLokasyonId?: string; // transfer: the vitrin
  fromName?: string;
  toName?: string;
  vitrinStock?: number;
  depoAvailable?: number;
  idleDays?: number; // ölü stok: days since the last exit (or since the first record)
  valueTl?: number | null; // ölü stok: at the purchase price; shown only with the Finans paneli
  transferId?: string; // transfer: the sevk the press posted
  lastOutOn?: string | null;
  currentPriceC?: string | null; // ölü stok: the C price before Fiyatı düşür, as stored
  suggestedPriceC?: string | null;
  saleCurrency?: string;
  topic?: "fiyat" | "rakip_stok" | "haber" | "taktik" | "kime_satilir"; // radar
  finding?: string;
  meaning?: string;
  suggestion?: string;
  confidence?: "yuksek" | "orta" | "dusuk";
  sources?: RadarSource[];
  remindOn?: string | null; // radar: look again on this day
  lessonKey?: string; // ders
};

export const stockDeckCard = pgTable(
  "stock_deck_card",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    forDay: date("for_day", { mode: "string" }).notNull(), // Istanbul day it was dealt
    kind: stockDeckKind("kind").notNull(),
    refKey: text("ref_key").notNull(), // the product, or for radar and ders the topic, so the same thing is dealt once
    productId: uuid("product_id").references(() => product.id),
    title: text("title").notNull(),
    why: text("why").notNull(), // one or two sentences from our data
    lesson: text("lesson").notNull().default(""), // "Neden böyle": the rule behind the card, one sentence
    details: jsonb("details").$type<StockDeckDetails>().notNull().default({}),
    checks: jsonb("checks").$type<DeckCheck[]>().notNull().default([]),
    minutes: integer("minutes").notNull().default(2),
    status: stockDeckStatus("status").notNull().default("bekliyor"),
    decision: text("decision"), // yapildi: liste, transfer, firma_bul, fiyat_dusur, hatirlat, okudum
    skipReason: text("skip_reason"), // atlandi: gerekmiyor, zaten_yapildi, yanlis
    remindOn: date("remind_on", { mode: "string" }), // radar: dealt again on this day
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decidedBy: text("decided_by").references(() => user.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("stock_deck_card_ref_day_idx").on(t.kind, t.refKey, t.forDay), index("stock_deck_card_day_idx").on(t.forDay), index("stock_deck_card_status_idx").on(t.status)],
);

// Alım listesi: what the deck (or a person) says to order; the order itself is placed outside and marked here.
export const purchaseListItem = pgTable(
  "purchase_list_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id),
    quantity: numeric("quantity", { precision: 14, scale: 3 }).notNull(),
    note: text("note"),
    cardId: uuid("card_id").references(() => stockDeckCard.id),
    addedBy: text("added_by").references(() => user.id),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
    orderedAt: timestamp("ordered_at", { withTimezone: true }),
    orderedBy: text("ordered_by").references(() => user.id),
  },
  (t) => [index("purchase_list_item_open_idx").on(t.productId).where(sql`${t.orderedAt} is null`)],
);
