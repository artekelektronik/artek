CREATE TYPE "public"."campaign_kind" AS ENUM('urun', 'grup', 'ozel');--> statement-breakpoint
CREATE TYPE "public"."opportunity_stage" AS ENUM('incele', 'taslak', 'takip', 'kapali');--> statement-breakpoint
ALTER TYPE "public"."activity_entity" ADD VALUE 'firsat';--> statement-breakpoint
CREATE TABLE "firm_restriction" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"norm_name" text NOT NULL,
	"domain" text,
	"lead_id" uuid,
	"customer_id" uuid,
	"active" boolean DEFAULT true NOT NULL,
	"reason" text DEFAULT 'Rakip · Bilgi paylaşma' NOT NULL,
	"marked_by" text,
	"marked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lifted_by" text,
	"lifted_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead_opportunity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL,
	"lead_id" uuid NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL,
	"signal" text NOT NULL,
	"question" text DEFAULT '' NOT NULL,
	"stage" "opportunity_stage" DEFAULT 'incele' NOT NULL,
	"last_outcome" text,
	"last_contact_at" timestamp with time zone,
	"last_contact_channel" text,
	"follow_up_on" date,
	"plan_note" text,
	"close_reason" text,
	"closed_by_restriction" boolean DEFAULT false NOT NULL,
	"subject" text,
	"draft_body" text,
	"approved_recipient" text,
	"draft_version" integer DEFAULT 0 NOT NULL,
	"approved_version" integer,
	"approved_by" text,
	"approved_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text
);
--> statement-breakpoint
CREATE TABLE "opportunity_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"opportunity_id" uuid NOT NULL,
	"user_id" text,
	"request_id" text NOT NULL,
	"action" text NOT NULL,
	"from_stage" "opportunity_stage",
	"to_stage" "opportunity_stage",
	"version" integer,
	"channel" text,
	"outcome" text,
	"contact_at" timestamp with time zone,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"record_source" text DEFAULT 'kullanici' NOT NULL,
	"follow_up_on" date,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "opportunity_source" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"opportunity_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"report" text NOT NULL,
	"report_date" date,
	"source_key" text NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL,
	"why" text NOT NULL,
	"question" text,
	"signal" text,
	"links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"added_by" text,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_campaign" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"kind" "campaign_kind" NOT NULL,
	"product_id" uuid,
	"group_key" text,
	"market" text DEFAULT 'Türkiye' NOT NULL,
	"stock_note" jsonb,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "sales_campaign_target" CHECK (("sales_campaign"."kind" = 'urun' AND "sales_campaign"."product_id" IS NOT NULL AND "sales_campaign"."group_key" IS NULL) OR ("sales_campaign"."kind" IN ('grup', 'ozel') AND "sales_campaign"."group_key" IS NOT NULL AND "sales_campaign"."product_id" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "firm_restriction" ADD CONSTRAINT "firm_restriction_lead_id_lead_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."lead"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "firm_restriction" ADD CONSTRAINT "firm_restriction_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "firm_restriction" ADD CONSTRAINT "firm_restriction_marked_by_user_id_fk" FOREIGN KEY ("marked_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "firm_restriction" ADD CONSTRAINT "firm_restriction_lifted_by_user_id_fk" FOREIGN KEY ("lifted_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_opportunity" ADD CONSTRAINT "lead_opportunity_campaign_id_sales_campaign_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."sales_campaign"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_opportunity" ADD CONSTRAINT "lead_opportunity_lead_id_lead_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."lead"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_opportunity" ADD CONSTRAINT "lead_opportunity_approved_by_user_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_opportunity" ADD CONSTRAINT "lead_opportunity_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_event" ADD CONSTRAINT "opportunity_event_opportunity_id_lead_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."lead_opportunity"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_event" ADD CONSTRAINT "opportunity_event_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_source" ADD CONSTRAINT "opportunity_source_opportunity_id_lead_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."lead_opportunity"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_source" ADD CONSTRAINT "opportunity_source_added_by_user_id_fk" FOREIGN KEY ("added_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_campaign" ADD CONSTRAINT "sales_campaign_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_campaign" ADD CONSTRAINT "sales_campaign_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "firm_restriction_active_idx" ON "firm_restriction" USING btree ("norm_name") WHERE "firm_restriction"."active";--> statement-breakpoint
CREATE INDEX "firm_restriction_domain_idx" ON "firm_restriction" USING btree ("domain");--> statement-breakpoint
CREATE UNIQUE INDEX "lead_opportunity_campaign_lead_idx" ON "lead_opportunity" USING btree ("campaign_id","lead_id");--> statement-breakpoint
CREATE INDEX "lead_opportunity_stage_idx" ON "lead_opportunity" USING btree ("campaign_id","stage","follow_up_on");--> statement-breakpoint
CREATE INDEX "lead_opportunity_lead_idx" ON "lead_opportunity" USING btree ("lead_id");--> statement-breakpoint
CREATE UNIQUE INDEX "opportunity_event_request_idx" ON "opportunity_event" USING btree ("opportunity_id","request_id");--> statement-breakpoint
CREATE INDEX "opportunity_event_opportunity_idx" ON "opportunity_event" USING btree ("opportunity_id","recorded_at");--> statement-breakpoint
CREATE UNIQUE INDEX "opportunity_source_key_idx" ON "opportunity_source" USING btree ("opportunity_id","source_key");--> statement-breakpoint
CREATE UNIQUE INDEX "sales_campaign_product_market_idx" ON "sales_campaign" USING btree ("product_id","market") WHERE "sales_campaign"."product_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "sales_campaign_group_market_idx" ON "sales_campaign" USING btree ("group_key","market") WHERE "sales_campaign"."group_key" is not null;