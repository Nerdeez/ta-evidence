CREATE TYPE "public"."portfolio_role" AS ENUM('admin', 'editor', 'viewer');--> statement-breakpoint
CREATE TYPE "public"."portfolio_visibility" AS ENUM('private', 'public');--> statement-breakpoint
CREATE TABLE "portfolio_member" (
	"portfolio_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"role" "portfolio_role" NOT NULL,
	CONSTRAINT "portfolio_member_user_id_portfolio_id_pk" PRIMARY KEY("user_id","portfolio_id")
);
--> statement-breakpoint
CREATE TABLE "portfolio" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"owner_user_id" text NOT NULL,
	"visibility" "portfolio_visibility" DEFAULT 'private' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "portfolio_name_not_blank" CHECK ("portfolio"."name" ~ '[^[:space:]]')
);
--> statement-breakpoint
ALTER TABLE "portfolio_member" ADD CONSTRAINT "portfolio_member_portfolio_id_portfolio_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolio"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_member" ADD CONSTRAINT "portfolio_member_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio" ADD CONSTRAINT "portfolio_owner_user_id_user_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "portfolio_member_portfolio_idx" ON "portfolio_member" USING btree ("portfolio_id");--> statement-breakpoint
CREATE UNIQUE INDEX "portfolio_single_admin_idx" ON "portfolio_member" USING btree ("portfolio_id") WHERE "portfolio_member"."role" = 'admin';--> statement-breakpoint
CREATE INDEX "portfolio_owner_idx" ON "portfolio" USING btree ("owner_user_id");