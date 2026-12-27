CREATE TYPE "public"."stock_deck_kind" AS ENUM('alim', 'transfer', 'olu_stok', 'radar', 'ders');--> statement-breakpoint
CREATE TYPE "public"."stock_deck_status" AS ENUM('bekliyor', 'yapildi', 'sonra', 'atlandi');--> statement-breakpoint
CREATE TABLE "purchase_list_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"quantity" numeric(14, 3) NOT NULL,
	"note" text,
	"card_id" uuid,
	"added_by" text,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ordered_at" timestamp with time zone,
	"ordered_by" text
);
--> statement-breakpoint
CREATE TABLE "stock_deck_card" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"for_day" date NOT NULL,
	"kind" "stock_deck_kind" NOT NULL,
	"ref_key" text NOT NULL,
	"product_id" uuid,
	"title" text NOT NULL,
	"why" text NOT NULL,
	"lesson" text DEFAULT '' NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"checks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"minutes" integer DEFAULT 2 NOT NULL,
	"status" "stock_deck_status" DEFAULT 'bekliyor' NOT NULL,
	"decision" text,
	"skip_reason" text,
	"remind_on" date,
	"decided_at" timestamp with time zone,
	"decided_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "purchase_list_item" ADD CONSTRAINT "purchase_list_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_list_item" ADD CONSTRAINT "purchase_list_item_card_id_stock_deck_card_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."stock_deck_card"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_list_item" ADD CONSTRAINT "purchase_list_item_added_by_user_id_fk" FOREIGN KEY ("added_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_list_item" ADD CONSTRAINT "purchase_list_item_ordered_by_user_id_fk" FOREIGN KEY ("ordered_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_deck_card" ADD CONSTRAINT "stock_deck_card_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_deck_card" ADD CONSTRAINT "stock_deck_card_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "purchase_list_item_open_idx" ON "purchase_list_item" USING btree ("product_id") WHERE "purchase_list_item"."ordered_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "stock_deck_card_ref_day_idx" ON "stock_deck_card" USING btree ("kind","ref_key","for_day");--> statement-breakpoint
CREATE INDEX "stock_deck_card_day_idx" ON "stock_deck_card" USING btree ("for_day");--> statement-breakpoint
CREATE INDEX "stock_deck_card_status_idx" ON "stock_deck_card" USING btree ("status");