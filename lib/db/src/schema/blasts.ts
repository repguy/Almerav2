import { pgTable, text, serial, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const blastsTable = pgTable("blasts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  channel: text("channel").notNull(), // email | sms | whatsapp
  subject: text("subject"),
  message: text("message").notNull(),
  segment: text("segment").notNull(), // all | vip | by_city | repeat_buyers | newsletter
  segmentFilter: text("segment_filter"),
  couponCode: text("coupon_code"),
  status: text("status").default("draft").notNull(), // draft | scheduled | sent | failed
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  recipientCount: integer("recipient_count").default(0),
  delivered: integer("delivered").default(0),
  opened: integer("opened").default(0),
  clicked: integer("clicked").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBlastSchema = createInsertSchema(blastsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertBlast = z.infer<typeof insertBlastSchema>;
export type Blast = typeof blastsTable.$inferSelect;
