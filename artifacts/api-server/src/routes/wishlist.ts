import { Router } from "express";
import { db } from "@workspace/db";
import { wishlistTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

router.get("/wishlist", requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await db.select().from(wishlistTable).where(eq(wishlistTable.customerId, req.userId!));
    const products = await Promise.all(items.map(async (w) => {
      const [p] = await db.select().from(productsTable).where(eq(productsTable.id, w.productId)).limit(1);
      return p ? { ...p, price: Number(p.price), salePrice: p.salePrice ? Number(p.salePrice) : undefined } : null;
    }));
    res.json(products.filter(Boolean));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/wishlist/:productId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.params.productId);
    const existing = await db.select().from(wishlistTable)
      .where(and(eq(wishlistTable.customerId, req.userId!), eq(wishlistTable.productId, productId))).limit(1);
    if (existing.length === 0) {
      await db.insert(wishlistTable).values({ customerId: req.userId!, productId });
    }
    res.json({ message: "Added to wishlist" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/wishlist/:productId", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.delete(wishlistTable)
      .where(and(eq(wishlistTable.customerId, req.userId!), eq(wishlistTable.productId, Number(req.params.productId))));
    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
