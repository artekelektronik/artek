CREATE TYPE "public"."deck_kind" AS ENUM('talep', 'teklif', 'tekrar_alim', 'geri_kazan', 'sessiz', 'aday');--> statement-breakpoint
CREATE TYPE "public"."deck_owner" AS ENUM('yazi', 'telefon');--> statement-breakpoint
CREATE TYPE "public"."deck_status" AS ENUM('bekliyor', 'gonderildi', 'arandi', 'sonra', 'atlandi');--> statement-breakpoint
CREATE TYPE "public"."quote_outcome" AS ENUM('siparis', 'olmadi');--> statement-breakpoint
CREATE TABLE "deck_card" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"for_day" date NOT NULL,
	"kind" "deck_kind" NOT NULL,
	"owner" "deck_owner" NOT NULL,
	"ref_id" text NOT NULL,
	"customer_id" uuid,
	"title" text NOT NULL,
	"name" text NOT NULL,
	"why" text NOT NULL,
	"to" text,
	"subject" text,
	"body" text,
	"checks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"minutes" integer DEFAULT 2 NOT NULL,
	"status" "deck_status" DEFAULT 'bekliyor' NOT NULL,
	"skip_reason" text,
	"call_outcome" "suggestion_outcome",
	"decided_at" timestamp with time zone,
	"decided_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "quote" ADD COLUMN "sent_on" date;--> statement-breakpoint
ALTER TABLE "quote" ADD COLUMN "outcome" "quote_outcome";--> statement-breakpoint
ALTER TABLE "deck_card" ADD CONSTRAINT "deck_card_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deck_card" ADD CONSTRAINT "deck_card_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "deck_card_ref_day_idx" ON "deck_card" USING btree ("kind","ref_id","for_day");--> statement-breakpoint
CREATE INDEX "deck_card_day_idx" ON "deck_card" USING btree ("for_day");--> statement-breakpoint
CREATE INDEX "deck_card_status_idx" ON "deck_card" USING btree ("status");