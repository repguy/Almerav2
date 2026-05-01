import { pgTable, text, serial, boolean, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const adPlatformsTable = pgTable("ad_platforms", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull().unique(), // facebook | google | tiktok
  isConnected: boolean("is_connected").default(false).notNull(),
  accountId: text("account_id"),
  accountName: text("account_name"),
  apiKey: text("api_key"),
  totalSpend: numeric("total_spend", { precision: 10, scale: 2 }).default("0"),
  totalImpressions: integer("total_impressions").default(0),
  totalClicks: integer("total_clicks").default(0),
  totalConversions: integer("total_conversions").default(0),
  roas: numeric("roas", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adCampaignsTable = pgTable("ad_campaigns", {
  id: serial("id").primaryKey(),
  platformId: integer("platform_id").references(() => adPlatformsTable.id),
  platform: text("platform").notNull(),
  name: text("name").notNull(),
  status: text("status").default("draft").notNull(), // active | paused | stopped | draft
  budget: numeric("budget", { precision: 10, scale: 2 }).notNull(),
  spend: numeric("spend", { precision: 10, scale: 2 }).default("0"),
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  ctr: numeric("ctr", { precision: 5, scale: 2 }).default("0"),
  conversions: integer("conversions").default(0),
  roas: numeric("roas", { precision: 10, scale: 2 }).default("0"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  creativeUrl: text("creative_url"),
  productId: integer("product_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAdPlatformSchema = createInsertSchema(adPlatformsTable).omit({
  id: true,
  createdAt: true,
});
export const insertAdCampaignSchema = createInsertSchema(adCampaignsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertAdPlatform = z.infer<typeof insertAdPlatformSchema>;
export type AdPlatform = typeof adPlatformsTable.$inferSelect;
export type AdCampaign = typeof adCampaignsTable.$inferSelect;
