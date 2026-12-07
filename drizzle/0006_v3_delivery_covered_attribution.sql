ALTER TABLE "deliveries" ADD COLUMN "builder_name" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "builder_name_public" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "owner_name" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "owner_name_public" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "offerings" ADD COLUMN "covered_area_sqft" integer;