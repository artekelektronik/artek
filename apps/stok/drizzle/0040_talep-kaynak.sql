ALTER TABLE "quote_request" ADD COLUMN "channel" text DEFAULT 'form' NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_request" ADD COLUMN "source" text;