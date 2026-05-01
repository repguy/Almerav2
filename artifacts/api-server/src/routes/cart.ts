import { Router } from "express";
import { db } from "@workspace/db";
import { cartSessionsTable, cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { optionalAuth, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

async function getOrCreateCart(userId?: number, sessionId?: string) {
  if (userId) {
    const [cart] = await db.select().from(cartSessionsTable).where(eq(cartSessionsTable.customerId, userId)).limit(1);
    if (cart) return cart;
    const [newCart] = await db.insert(cartSessionsTable).values({ customerId: userId }).returning();
    return newCart;
  }
  if (sessionId) {
    const [cart] = await db.select().from(cartSessionsTable).where(eq(cartSessionsTable.sessionId, sessionId)).limit(1);
    if (cart) return cart;
    const [newCart] = await db.insert(cartSessionsTable).values({ sessionId }).returning();
    return newCart;
  }
  const [newCart] = await db.insert(cartSessionsTable).values({ sessionId: `anon-${Date.now()}` }).returning();
  return newCart;
}

async function buildCartResponse(cartId: number, cartKey: { id: number }) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.cartId, cartId));
  const enriched = await Promise.all(items.map(async (item) => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
    return {
      ...item,
      price: Number(item.price),
      product: product ? {
        ...product,
        price: Number(product.price),
        salePrice: product.salePrice ? Number(product.salePrice) : undefined,
      } : null,
    };
  }));
  const subtotal = enriched.reduce((s, i) => s + i.price * i.quantity, 0);
  return { id: cartKey.id, items: enriched, subtotal, discount: 0, total: subtotal };
}

router.use(optionalAuth);

router.get("/cart", async (req: AuthRequest, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string;
    const cart = await getOrCreateCart(req.userId, sessionId);
    res.json(await buildCartResponse(cart.id, cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/cart/items", async (req: AuthRequest, res) => {
  try {
    const { productId, quantity, size, color } = req.body;
    const sessionId = req.headers["x-session-id"] as string;
    const cart = await getOrCreateCart(req.userId, sessionId);
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, Number(productId))).limit(1);
    if (!product) { res.status(404).json({ message: "Product not found" }); return; }
    const price = Number(product.salePrice || product.price);
    const [existing] = await db.select().from(cartItemsTable).where(
      and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, Number(productId)))
    ).limit(1);
    if (existing) {
      await db.update(cartItemsTable).set({ quantity: existing.quantity + Number(quantity) }).where(eq(cartItemsTable.id, existing.id));
    } else {
      await db.insert(cartItemsTable).values({ cartId: cart.id, productId: Number(productId), quantity: Number(quantity), size, color, price: String(price) });
    }
    res.json(await buildCartResponse(cart.id, cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/cart/items/:itemId", async (req: AuthRequest, res) => {
  try {
    const { quantity } = req.body;
    if (Number(quantity) <= 0) {
      await db.delete(cartItemsTable).where(eq(cartItemsTable.id, Number(req.params.itemId)));
    } else {
      await db.update(cartItemsTable).set({ quantity: Number(quantity) }).where(eq(cartItemsTable.id, Number(req.params.itemId)));
    }
    const sessionId = req.headers["x-session-id"] as string;
    const cart = await getOrCreateCart(req.userId, sessionId);
    res.json(await buildCartResponse(cart.id, cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/cart/items/:itemId", async (req: AuthRequest, res) => {
  try {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, Number(req.params.itemId)));
    const sessionId = req.headers["x-session-id"] as string;
    const cart = await getOrCreateCart(req.userId, sessionId);
    res.json(await buildCartResponse(cart.id, cart));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/cart", async (req: AuthRequest, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string;
    const cart = await getOrCreateCart(req.userId, sessionId);
    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
    res.json({ message: "Cart cleared" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
