import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, productsTable, paymentSettingsTable, couponsTable, customersTable } from "@workspace/db";
import { eq, desc, ilike, and, or } from "drizzle-orm";
import { requireAuth, requireAdmin, optionalAuth, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

function formatOrder(o: typeof ordersTable.$inferSelect) {
  return {
    ...o,
    subtotal: Number(o.subtotal),
    discount: Number(o.discount || 0),
    codFee: Number(o.codFee || 0),
    total: Number(o.total),
  };
}

router.post("/orders", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode, guestName, guestEmail, guestPhone } = req.body;

    let customerName = guestName || "Guest";
    let customerEmail = guestEmail;
    let customerPhone = guestPhone;

    if (req.userId) {
      const [c] = await db.select().from(customersTable).where(eq(customersTable.id, req.userId)).limit(1);
      if (c) { customerName = c.name; customerEmail = c.email; customerPhone = c.phone || guestPhone; }
    }

    const enrichedItems = await Promise.all(items.map(async (item: any) => {
      const [p] = await db.select().from(productsTable).where(eq(productsTable.id, Number(item.productId))).limit(1);
      const price = Number(p?.salePrice || p?.price || 0);
      return {
        productId: Number(item.productId),
        productName: p?.name || "Product",
        productImage: p?.images?.[0] || "",
        quantity: Number(item.quantity),
        size: item.size,
        color: item.color,
        price,
      };
    }));

    let subtotal = enrichedItems.reduce((s: number, i: any) => s + i.price * i.quantity, 0);
    let discount = 0;
    let codFee = 0;

    if (couponCode) {
      const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, couponCode)).limit(1);
      if (coupon && coupon.isActive) {
        if (coupon.type === "percent_off") discount = subtotal * Number(coupon.value) / 100;
        else if (coupon.type === "flat_off") discount = Number(coupon.value);
        await db.update(couponsTable).set({ usedCount: coupon.usedCount + 1 }).where(eq(couponsTable.id, coupon.id));
      }
    }

    if (paymentMethod === "cod") {
      const [codSettings] = await db.select().from(paymentSettingsTable).where(eq(paymentSettingsTable.type, "cod")).limit(1);
      if (codSettings?.codEnabled) codFee = Number(codSettings.codFee || 0);
    }

    const total = subtotal - discount + codFee;
    const status = paymentMethod === "cod" ? "confirmed" : "pending_approval";

    const [order] = await db.insert(ordersTable).values({
      customerId: req.userId,
      customerName, customerEmail, customerPhone,
      items: enrichedItems,
      shippingAddress,
      paymentMethod,
      subtotal: String(subtotal),
      discount: String(discount),
      codFee: String(codFee),
      total: String(total),
      couponCode,
      status,
    }).returning();

    res.status(201).json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed to create order" });
  }
});

router.get("/orders", requireAuth, async (req: AuthRequest, res) => {
  try {
    const orders = await db.select().from(ordersTable).where(eq(ordersTable.customerId, req.userId!)).orderBy(desc(ordersTable.createdAt));
    res.json(orders.map(formatOrder));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/orders/:id", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, Number(req.params.id))).limit(1);
    if (!order) { res.status(404).json({ message: "Not found" }); return; }
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/orders/:id/upload-proof", optionalAuth, async (req, res) => {
  try {
    const { proofImageUrl } = req.body;
    const [order] = await db.update(ordersTable)
      .set({ proofImageUrl, status: "pending_approval" })
      .where(eq(ordersTable.id, Number(req.params.id)))
      .returning();
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

// Admin order routes
router.get("/admin/orders", requireAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    let query = db.select().from(ordersTable);
    const conditions = [];
    if (status) conditions.push(eq(ordersTable.status, String(status)));
    if (search) conditions.push(or(ilike(ordersTable.customerName, `%${search}%`), ilike(ordersTable.customerEmail!, `%${search}%`))!);
    const orders = await db.select().from(ordersTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(ordersTable.createdAt))
      .limit(Number(limit))
      .offset((Number(page) - 1) * Number(limit));
    res.json({ orders: orders.map(formatOrder), total: orders.length, page: Number(page), limit: Number(limit) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/admin/orders/:id/approve", requireAdmin, async (req, res) => {
  try {
    const [order] = await db.update(ordersTable).set({ status: "confirmed" }).where(eq(ordersTable.id, Number(req.params.id))).returning();
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/admin/orders/:id/reject", requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const [order] = await db.update(ordersTable).set({ status: "rejected", rejectionReason: reason }).where(eq(ordersTable.id, Number(req.params.id))).returning();
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status, trackingNumber, note } = req.body;
    const [order] = await db.update(ordersTable)
      .set({ status, trackingNumber, note, updatedAt: new Date() })
      .where(eq(ordersTable.id, Number(req.params.id)))
      .returning();
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
