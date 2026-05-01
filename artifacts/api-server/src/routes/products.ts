import { Router } from "express";
import { db } from "@workspace/db";
import {
  productsTable, categoriesTable, reviewsTable
} from "@workspace/db";
import { eq, ilike, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

async function enrichProduct(p: typeof productsTable.$inferSelect) {
  const category = p.categoryId
    ? (await db.select().from(categoriesTable).where(eq(categoriesTable.id, p.categoryId)).limit(1))[0] || null
    : null;
  const reviews = await db.select({ rating: reviewsTable.rating })
    .from(reviewsTable)
    .where(and(eq(reviewsTable.productId, p.id), eq(reviewsTable.approved, true)));
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return {
    ...p,
    price: Number(p.price),
    salePrice: p.salePrice ? Number(p.salePrice) : undefined,
    category,
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length,
  };
}

router.get("/products", async (req, res) => {
  try {
    const { page = 1, limit = 12, category, search, minPrice, maxPrice, onSale, sort } = req.query;
    const conditions = [];
    if (category) {
      const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, String(category))).limit(1);
      if (cat[0]) conditions.push(eq(productsTable.categoryId, cat[0].id));
    }
    if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
    if (minPrice) conditions.push(gte(productsTable.price, String(minPrice)));
    if (maxPrice) conditions.push(lte(productsTable.price, String(maxPrice)));
    if (onSale === "true") conditions.push(eq(productsTable.isOnSale, true));

    let orderBy;
    if (sort === "price_asc") orderBy = asc(productsTable.price);
    else if (sort === "price_desc") orderBy = desc(productsTable.price);
    else orderBy = desc(productsTable.createdAt);

    const offset = (Number(page) - 1) * Number(limit);
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const products = await db.select().from(productsTable).where(where).orderBy(orderBy).limit(Number(limit)).offset(offset);
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(where);
    const enriched = await Promise.all(products.map(enrichProduct));
    res.json({ products: enriched, total: Number(count), page: Number(page), limit: Number(limit) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/products/featured", async (req, res) => {
  try {
    const products = await db.select().from(productsTable).where(eq(productsTable.isFeatured, true)).limit(8);
    const enriched = await Promise.all(products.map(enrichProduct));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/products/sale", async (req, res) => {
  try {
    const products = await db.select().from(productsTable).where(eq(productsTable.isOnSale, true)).limit(20);
    const enriched = await Promise.all(products.map(enrichProduct));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const [p] = await db.select().from(productsTable).where(eq(productsTable.id, Number(req.params.id))).limit(1);
    if (!p) { res.status(404).json({ message: "Not found" }); return; }
    res.json(await enrichProduct(p));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/products", requireAdmin, async (req, res) => {
  try {
    const { name, description, price, salePrice, stock, images, categoryId, sizes, colors, isFeatured, isOnSale } = req.body;
    const [p] = await db.insert(productsTable).values({
      name, description, price: String(price),
      salePrice: salePrice ? String(salePrice) : undefined,
      stock: Number(stock) || 0, images: images || [], categoryId: categoryId ? Number(categoryId) : undefined,
      sizes: sizes || [], colors: colors || [], isFeatured: !!isFeatured, isOnSale: !!isOnSale
    }).returning();
    res.status(201).json(await enrichProduct(p));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/products/:id", requireAdmin, async (req, res) => {
  try {
    const { name, description, price, salePrice, stock, images, categoryId, sizes, colors, isFeatured, isOnSale } = req.body;
    const [p] = await db.update(productsTable).set({
      name, description, price: price ? String(price) : undefined,
      salePrice: salePrice ? String(salePrice) : null,
      stock: stock !== undefined ? Number(stock) : undefined,
      images: images, categoryId: categoryId ? Number(categoryId) : null,
      sizes: sizes, colors: colors, isFeatured: isFeatured !== undefined ? !!isFeatured : undefined,
      isOnSale: isOnSale !== undefined ? !!isOnSale : undefined
    }).where(eq(productsTable.id, Number(req.params.id))).returning();
    if (!p) { res.status(404).json({ message: "Not found" }); return; }
    res.json(await enrichProduct(p));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/products/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

// Categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    const enriched = await Promise.all(categories.map(async (c) => {
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.categoryId, c.id));
      return { ...c, productCount: Number(count) };
    }));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/categories", requireAdmin, async (req, res) => {
  try {
    const { name, image } = req.body;
    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const [c] = await db.insert(categoriesTable).values({ name, slug, image }).returning();
    res.status(201).json({ ...c, productCount: 0 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/categories/:id", requireAdmin, async (req, res) => {
  try {
    const { name, image } = req.body;
    const slug = name ? name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") : undefined;
    const [c] = await db.update(categoriesTable).set({ name, slug, image }).where(eq(categoriesTable.id, Number(req.params.id))).returning();
    res.json(c);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.delete("/categories/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(categoriesTable).where(eq(categoriesTable.id, Number(req.params.id)));
    res.json({ message: "Deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
