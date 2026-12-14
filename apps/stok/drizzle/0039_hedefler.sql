CREATE TABLE "loan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bank" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"balance" numeric(14, 2) NOT NULL,
	"annual_rate" numeric(6, 2) NOT NULL,
	"monthly_payment" numeric(14, 2) NOT NULL,
	"ends_on" date,
	"closed_at" timestamp with time zone,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "monthly_goal" (
	"month" text PRIMARY KEY NOT NULL,
	"revenue" numeric(14, 2),
	"coverage" numeric(5, 2),
	"growth" numeric(6, 2),
	"margin" numeric(5, 2),
	"receivables" numeric(14, 2),
	"trafo_units" integer,
	"updated_by" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "loan" ADD CONSTRAINT "loan_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "monthly_goal" ADD CONSTRAINT "monthly_goal_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;