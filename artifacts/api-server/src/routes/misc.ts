import { Router } from "express";
import { db } from "@workspace/db";
import {
  couponsTable, announcementsTable, paymentSettingsTable,
  campaignsTable, bundlesTable, productsTable
} from "@workspace/db";
import { eq, and, lte, gte, or } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

// Coupons
router.post("/coupons/validate", async (req, res) => {
  try {
    const { code, orderTotal } = req.body;
    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code)).limit(1);
    if (!coupon || !coupon.isActive) {
      res.json({ valid: false, discount: 0, message: "Coupon not found or inactive" });
      return;
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      res.json({ valid: false, discount: 0, message: "Coupon has expired" });
      return;
    }
    if (coupon.minOrderAmount && orderTotal < Number(coupon.minOrderAmount)) {
      res.json({ valid: false, discount: 0, message: `Minimum order amount is Rs. ${coupon.minOrderAmount}` });
      return;
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      res.json({ valid: false, discount: 0, message: "Coupon usage limit reached" });
      return;
    }
    let discount = 0;
    if (coupon.type === "percent_off") discount = orderTotal * Number(coupon.value) / 100;
    else if (coupon.type === "flat_off") discount = Number(coupon.value);
    res.json({ valid: true, discount, coupon: { ...coupon, value: Number(coupon.value) }, message: "Coupon applied!" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/coupons", requireAdmin, async (req, res) => {
  try {
    const coupons = await db.select().from(couponsTable);
    res.json(coupons.map(c => ({ ...c, value: Number(c.value) })));
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/coupons", requireAdmin, async (req, res) => {
  try {
    const { code, type, value, minOrderAmount, maxUses, expiresAt, isActive } = req.body;
    const [coupon] = await db.insert(couponsTable).values({
      code: code.toUpperCase(), type, value: String(value),
      minOrderAmount: minOrderAmount ? String(minOrderAmount) : undefined,
      maxUses: maxUses ? Number(maxUses) : undefined,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      isActive: isActive !== false,
    }).returning();
    res.status(201).json({ ...coupon, value: Number(coupon.value) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/coupons/:id", requireAdmin, async (req, res) => {
  try {
    const { code, type, value, minOrderAmount, maxUses, expiresAt, isActive } = req.body;
    const [coupon] = await db.update(couponsTable).set({
      code: code?.toUpperCase(), type, value: value ? String(value) : undefined,
      minOrderAmount: minOrderAmount ? String(minOrderAmount) : undefined,
      maxUses: maxUses ? Number(maxUses) : undefined,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      isActive,
    }).where(eq(couponsTable.id, Number(req.params.id))).returning();
    res.json({ ...coupon, value: Number(coupon.value) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/coupons/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(couponsTable).where(eq(couponsTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

// Announcements
router.get("/announcements/active", async (req, res) => {
  try {
    const now = new Date();
    const all = await db.select().from(announcementsTable).where(eq(announcementsTable.isActive, true));
    const active = all.filter(a => (!a.startDate || a.startDate <= now) && (!a.endDate || a.endDate >= now));
    res.json(active);
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/announcements", requireAdmin, async (req, res) => {
  try {
    res.json(await db.select().from(announcementsTable));
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/announcements", requireAdmin, async (req, res) => {
  try {
    const { text, isActive, startDate, endDate, bgColor, textColor } = req.body;
    const [a] = await db.insert(announcementsTable).values({
      text, isActive: isActive !== false,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      bgColor, textColor,
    }).returning();
    res.status(201).json(a);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/announcements/:id", requireAdmin, async (req, res) => {
  try {
    const { text, isActive, startDate, endDate, bgColor, textColor } = req.body;
    const [a] = await db.update(announcementsTable).set({
      text, isActive,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      bgColor, textColor,
    }).where(eq(announcementsTable.id, Number(req.params.id))).returning();
    res.json(a);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/announcements/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(announcementsTable).where(eq(announcementsTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

// Payment Settings
router.get("/payment-settings", async (req, res) => {
  try {
    res.json(await db.select().from(paymentSettingsTable).where(eq(paymentSettingsTable.isActive, true)));
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/payment-settings", requireAdmin, async (req, res) => {
  try {
    const [s] = await db.insert(paymentSettingsTable).values({
      ...req.body,
      codFee: req.body.codFee ? String(req.body.codFee) : "0",
    }).returning();
    res.status(201).json({ ...s, codFee: Number(s.codFee) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/payment-settings/:id", requireAdmin, async (req, res) => {
  try {
    const [s] = await db.update(paymentSettingsTable).set({
      ...req.body,
      codFee: req.body.codFee ? String(req.body.codFee) : undefined,
    }).where(eq(paymentSettingsTable.id, Number(req.params.id))).returning();
    res.json({ ...s, codFee: Number(s.codFee) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/payment-settings/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(paymentSettingsTable).where(eq(paymentSettingsTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

// Campaigns
router.get("/campaigns", async (req, res) => {
  try {
    res.json(await db.select().from(campaignsTable));
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/campaigns", requireAdmin, async (req, res) => {
  try {
    const { name, description, discountType, discountValue, startDate, endDate, isActive, targetType, categoryIds, productIds } = req.body;
    const [c] = await db.insert(campaignsTable).values({
      name, description, discountType, discountValue: String(discountValue),
      startDate: new Date(startDate), endDate: new Date(endDate),
      isActive: isActive !== false, targetType: targetType || "all",
      categoryIds: categoryIds || [], productIds: productIds || [],
    }).returning();
    res.status(201).json(c);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/campaigns/:id", requireAdmin, async (req, res) => {
  try {
    const { name, description, discountType, discountValue, startDate, endDate, isActive, targetType, categoryIds, productIds } = req.body;
    const [c] = await db.update(campaignsTable).set({
      name, description, discountType, discountValue: discountValue ? String(discountValue) : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      isActive, targetType, categoryIds, productIds,
    }).where(eq(campaignsTable.id, Number(req.params.id))).returning();
    res.json(c);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/campaigns/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(campaignsTable).where(eq(campaignsTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

// Bundles
router.get("/bundles", async (req, res) => {
  try {
    const bundles = await db.select().from(bundlesTable);
    const enriched = await Promise.all(bundles.map(async (b) => {
      const products = await Promise.all((b.productIds || []).map(async (pid) => {
        const [p] = await db.select().from(productsTable).where(eq(productsTable.id, pid)).limit(1);
        return p ? { ...p, price: Number(p.price), salePrice: p.salePrice ? Number(p.salePrice) : undefined } : null;
      }));
      return { ...b, bundlePrice: Number(b.bundlePrice), products: products.filter(Boolean) };
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/bundles", requireAdmin, async (req, res) => {
  try {
    const { name, description, bundlePrice, image, productIds } = req.body;
    const [b] = await db.insert(bundlesTable).values({
      name, description, bundlePrice: String(bundlePrice), image,
      productIds: (productIds || []).map(Number),
    }).returning();
    res.status(201).json({ ...b, bundlePrice: Number(b.bundlePrice) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/bundles/:id", requireAdmin, async (req, res) => {
  try {
    const { name, description, bundlePrice, image, productIds } = req.body;
    const [b] = await db.update(bundlesTable).set({
      name, description, bundlePrice: bundlePrice ? String(bundlePrice) : undefined,
      image, productIds: productIds?.map(Number),
    }).where(eq(bundlesTable.id, Number(req.params.id))).returning();
    res.json({ ...b, bundlePrice: Number(b.bundlePrice) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/bundles/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(bundlesTable).where(eq(bundlesTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
