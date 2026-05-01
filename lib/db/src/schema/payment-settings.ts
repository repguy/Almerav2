import { pgTable, text, serial, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paymentSettingsTable = pgTable("payment_settings", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // easypaisa | jazzcash | bank | cod
  accountName: text("account_name"),
  accountNumber: text("account_number"),
  bankName: text("bank_name"),
  iban: text("iban"),
  qrImage: text("qr_image"),
  codFee: numeric("cod_fee", { precision: 10, scale: 2 }).default("0"),
  codEnabled: boolean("cod_enabled").default(true),
  isActive: boolean("is_active").default(true).notNull(),
});

export const insertPaymentSettingSchema = createInsertSchema(paymentSettingsTable).omit({
  id: true,
});
export type InsertPaymentSetting = z.infer<typeof insertPaymentSettingSchema>;
export type PaymentSetting = typeof paymentSettingsTable.$inferSelect;
