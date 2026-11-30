CREATE SCHEMA "private";
--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'editor');--> statement-breakpoint
CREATE TYPE "public"."attribute_type" AS ENUM('text', 'number', 'boolean');--> statement-breakpoint
CREATE TYPE "public"."delivery_outcome" AS ENUM('leased', 'sold');--> statement-breakpoint
CREATE TYPE "public"."location_kind" AS ENUM('city', 'micro_market');--> statement-breakpoint
CREATE TYPE "public"."offering_kind" AS ENUM('lease', 'sale');--> statement-breakpoint
CREATE TYPE "public"."offering_status" AS ENUM('available', 'under_offer', 'closed', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."price_basis" AS ENUM('per_sqft_month', 'per_month', 'per_sqft', 'total');--> statement-breakpoint
CREATE TYPE "public"."publish_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."audience" AS ENUM('broker', 'investor', 'owner', 'occupier', 'contractor', 'other');--> statement-breakpoint
CREATE TYPE "public"."enquiry_status" AS ENUM('new', 'contacted', 'qualified', 'closed', 'spam');--> statement-breakpoint
CREATE TYPE "public"."ownership_basis" AS ENUM('owned', 'mou');--> statement-breakpoint
CREATE TABLE "rate_limit_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bucket" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'editor' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_email_lowercase" CHECK ("users"."email" = lower("users"."email"))
);
--> statement-breakpoint
CREATE TABLE "attribute_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"data_type" "attribute_type" NOT NULL,
	"unit" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "attribute_definitions_key_unique" UNIQUE("key"),
	CONSTRAINT "attribute_key_format" CHECK ("attribute_definitions"."key" ~ '^[a-z][a-z0-9_]*$')
);
--> statement-breakpoint
CREATE TABLE "deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"offering_id" uuid,
	"outcome" "delivery_outcome" NOT NULL,
	"completed_on" date NOT NULL,
	"area_sqft" integer NOT NULL,
	"headline" text,
	"is_public" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "deliveries_offeringId_unique" UNIQUE("offering_id"),
	CONSTRAINT "deliveries_area_positive" CHECK ("deliveries"."area_sqft" > 0)
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"kind" "location_kind" NOT NULL,
	"parent_id" uuid,
	CONSTRAINT "locations_slug_unique" UNIQUE("slug"),
	CONSTRAINT "locations_parent_rule" CHECK (("locations"."kind" = 'city' and "locations"."parent_id" is null) or ("locations"."kind" = 'micro_market' and "locations"."parent_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "offerings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"kind" "offering_kind" NOT NULL,
	"status" "offering_status" DEFAULT 'available' NOT NULL,
	"unit_label" text NOT NULL,
	"area_sqft" integer NOT NULL,
	"price_amount" numeric(14, 2),
	"price_basis" "price_basis",
	"price_visible" boolean DEFAULT false NOT NULL,
	"available_from" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "offerings_area_positive" CHECK ("offerings"."area_sqft" > 0),
	CONSTRAINT "offerings_price_positive" CHECK ("offerings"."price_amount" is null or "offerings"."price_amount" > 0),
	CONSTRAINT "offerings_price_pair" CHECK (("offerings"."price_amount" is null) = ("offerings"."price_basis" is null)),
	CONSTRAINT "offerings_visible_needs_price" CHECK (not "offerings"."price_visible" or "offerings"."price_amount" is not null),
	CONSTRAINT "offerings_basis_matches_kind" CHECK ("offerings"."price_basis" is null
        or ("offerings"."kind" = 'lease' and "offerings"."price_basis" in ('per_sqft_month', 'per_month'))
        or ("offerings"."kind" = 'sale' and "offerings"."price_basis" in ('per_sqft', 'total')))
);
--> statement-breakpoint
CREATE TABLE "properties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"property_type_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"address_line" text,
	"postal_code" text,
	"show_full_address" boolean DEFAULT false NOT NULL,
	"latitude" numeric(9, 6),
	"longitude" numeric(9, 6),
	"summary" text,
	"description" text,
	"total_area_sqft" integer,
	"year_built" integer,
	"floors" integer,
	"attributes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"publish_status" "publish_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"listing_valid_until" date,
	"is_featured" boolean DEFAULT false NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "properties_slug_unique" UNIQUE("slug"),
	CONSTRAINT "properties_area_positive" CHECK ("properties"."total_area_sqft" is null or "properties"."total_area_sqft" > 0),
	CONSTRAINT "properties_latitude_range" CHECK ("properties"."latitude" is null or abs("properties"."latitude") <= 90),
	CONSTRAINT "properties_longitude_range" CHECK ("properties"."longitude" is null or abs("properties"."longitude") <= 180)
);
--> statement-breakpoint
CREATE TABLE "property_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"storage_key" text NOT NULL,
	"alt" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_cover" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "property_media_storageKey_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
CREATE TABLE "property_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "property_types_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"detail" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid,
	"offering_id" uuid,
	"name" text NOT NULL,
	"phone" text,
	"email" text,
	"company" text,
	"audience" "audience" NOT NULL,
	"message" text,
	"status" "enquiry_status" DEFAULT 'new' NOT NULL,
	"internal_notes" text,
	"consented_at" timestamp with time zone NOT NULL,
	"first_responded_at" timestamp with time zone,
	"assigned_to" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "enquiries_contactable" CHECK ("enquiries"."phone" is not null or "enquiries"."email" is not null)
);
--> statement-breakpoint
CREATE TABLE "private"."owner_agreements" (
	"property_id" uuid PRIMARY KEY NOT NULL,
	"basis" "ownership_basis" NOT NULL,
	"owner_name" text,
	"owner_contact" text,
	"agreed_owner_amount" numeric(14, 2),
	"signed_on" date,
	"expires_on" date,
	"notes" text,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owner_agreements_mou_fields" CHECK ("private"."owner_agreements"."basis" <> 'mou' or ("private"."owner_agreements"."owner_name" is not null and "private"."owner_agreements"."signed_on" is not null)),
	CONSTRAINT "owner_agreements_dates" CHECK ("private"."owner_agreements"."expires_on" is null or "private"."owner_agreements"."signed_on" is null or "private"."owner_agreements"."expires_on" >= "private"."owner_agreements"."signed_on")
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_offering_id_offerings_id_fk" FOREIGN KEY ("offering_id") REFERENCES "public"."offerings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_parent_id_locations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."locations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offerings" ADD CONSTRAINT "offerings_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_property_type_id_property_types_id_fk" FOREIGN KEY ("property_type_id") REFERENCES "public"."property_types"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_media" ADD CONSTRAINT "property_media_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_offering_id_offerings_id_fk" FOREIGN KEY ("offering_id") REFERENCES "public"."offerings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "private"."owner_agreements" ADD CONSTRAINT "owner_agreements_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "private"."owner_agreements" ADD CONSTRAINT "owner_agreements_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "rate_limit_bucket_idx" ON "rate_limit_events" USING btree ("bucket","created_at");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "deliveries_property_idx" ON "deliveries" USING btree ("property_id");--> statement-breakpoint
CREATE INDEX "deliveries_public_idx" ON "deliveries" USING btree ("is_public","completed_on");--> statement-breakpoint
CREATE INDEX "locations_parent_idx" ON "locations" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "offerings_property_idx" ON "offerings" USING btree ("property_id");--> statement-breakpoint
CREATE INDEX "offerings_kind_status_idx" ON "offerings" USING btree ("kind","status");--> statement-breakpoint
CREATE INDEX "properties_status_idx" ON "properties" USING btree ("publish_status","published_at");--> statement-breakpoint
CREATE INDEX "properties_location_idx" ON "properties" USING btree ("location_id");--> statement-breakpoint
CREATE INDEX "properties_type_idx" ON "properties" USING btree ("property_type_id");--> statement-breakpoint
CREATE INDEX "properties_attributes_idx" ON "properties" USING gin ("attributes");--> statement-breakpoint
CREATE INDEX "property_media_property_idx" ON "property_media" USING btree ("property_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "property_media_one_cover" ON "property_media" USING btree ("property_id") WHERE "property_media"."is_cover";--> statement-breakpoint
CREATE INDEX "audit_entity_idx" ON "audit_log" USING btree ("entity_type","entity_id","created_at");--> statement-breakpoint
CREATE INDEX "enquiries_status_idx" ON "enquiries" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "enquiries_property_idx" ON "enquiries" USING btree ("property_id");