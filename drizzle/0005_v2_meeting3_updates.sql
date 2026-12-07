CREATE TYPE "public"."news_content_type" AS ENUM('news', 'article');--> statement-breakpoint
CREATE TYPE "public"."social_platform" AS ENUM('linkedin', 'instagram', 'facebook', 'advertisement');--> statement-breakpoint
CREATE TABLE "social_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"platform" "social_platform" NOT NULL,
	"caption" text NOT NULL,
	"image_storage_key" text,
	"post_url" text NOT NULL,
	"published_date" date NOT NULL,
	"property_id" uuid,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "news_items" ALTER COLUMN "original_url" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "outcomes" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "floor_label" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "client_name" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "client_name_public" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "story_line" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "video_urls" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "offerings" ADD COLUMN "floor_label" text;--> statement-breakpoint
ALTER TABLE "offerings" ADD COLUMN "super_area_sqft" integer;--> statement-breakpoint
ALTER TABLE "offerings" ADD COLUMN "carpet_area_sqft" integer;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "connectivity" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "nearby_tenants" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "features" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "sale_deal_summary" jsonb;--> statement-breakpoint
ALTER TABLE "news_items" ADD COLUMN "content_type" "news_content_type" DEFAULT 'news' NOT NULL;--> statement-breakpoint
ALTER TABLE "news_items" ADD COLUMN "body" text;--> statement-breakpoint
ALTER TABLE "news_items" ADD COLUMN "cover_image_key" text;--> statement-breakpoint
ALTER TABLE "news_items" ADD COLUMN "author_name" text;--> statement-breakpoint
ALTER TABLE "social_posts" ADD CONSTRAINT "social_posts_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE set null ON UPDATE no action;