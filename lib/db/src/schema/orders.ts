import { pgTable, text, serial, timestamp, numeric, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { customersTable } from "./customers";
import type { Address } from "./customers";

export const ORDER_STATUSES = [
  "placed",
  "pending_approval",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "rejected",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItemData = {
  id?: number;
  productId: number;
  productName: string;
  productImage?: string;
  quantity: number;
  size?: string;
  color?: string;
  price: number;
};

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customersTable.id),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email"),
  customerPhone: text("customer_phone"),
  items: jsonb("items").$type<OrderItemData[]>().notNull().default([]),
  shippingAddress: jsonb("shipping_address").$type<Address>().notNull(),
  paymentMethod: text("payment_method").notNull(),
  proofImageUrl: text("proof_image_url"),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  codFee: numeric("cod_fee", { precision: 10, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  couponCode: text("coupon_code"),
  status: text("status").notNull().default("placed"),
  trackingNumber: text("tracking_number"),
  rejectionReason: text("rejection_reason"),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
