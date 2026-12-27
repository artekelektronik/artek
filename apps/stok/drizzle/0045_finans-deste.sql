CREATE TYPE "public"."finance_kind" AS ENUM('ay_kapanisi', 'gidisat', 'tahsilat', 'kur', 'buyuk_fatura');--> statement-breakpoint
CREATE TYPE "public"."finance_status" AS ENUM('bekliyor', 'gonderildi', 'yapildi', 'sonra', 'atlandi');--> statement-breakpoint
CREATE TABLE "finance_card" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"for_day" date NOT NULL,
	"kind" "finance_kind" NOT NULL,
	"ref_id" text NOT NULL,
	"customer_id" uuid,
	"title" text NOT NULL,
	"name" text NOT NULL,
	"why" text NOT NULL,
	"to" text,
	"subject" text,
	"body" text,
	"checks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"minutes" integer DEFAULT 2 NOT NULL,
	"status" "finance_status" DEFAULT 'bekliyor' NOT NULL,
	"outcome" text,
	"decided_at" timestamp with time zone,
	"decided_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "finance_card" ADD CONSTRAINT "finance_card_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_card" ADD CONSTRAINT "finance_card_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "finance_card_ref_day_idx" ON "finance_card" USING btree ("kind","ref_id","for_day");--> statement-breakpoint
CREATE INDEX "finance_card_day_idx" ON "finance_card" USING btree ("for_day");--> statement-breakpoint
CREATE INDEX "finance_card_status_idx" ON "finance_card" USING btree ("status");