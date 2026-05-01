import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, customersTable, ordersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireAdmin, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

router.get("/products/:productId/reviews", async (req, res) => {
  try {
    const reviews = await db.select().from(reviewsTable)
      .where(and(eq(reviewsTable.productId, Number(req.params.productId)), eq(reviewsTable.approved, true)));
    res.json(reviews.map(r => ({ ...r })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/products/:productId/reviews", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { rating, text } = req.body;
    const [customer] = await db.select({ name: customersTable.name }).from(customersTable).where(eq(customersTable.id, req.userId!)).limit(1);
    const [review] = await db.insert(reviewsTable).values({
      productId: Number(req.params.productId),
      customerId: req.userId!,
      customerName: customer?.name || "Customer",
      rating: Number(rating),
      text,
      approved: false,
    }).returning();
    res.status(201).json(review);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.get("/admin/reviews", requireAdmin, async (req, res) => {
  try {
    const { approved } = req.query;
    let reviews;
    if (approved === "true") {
      reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.approved, true));
    } else if (approved === "false") {
      reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.approved, false));
    } else {
      reviews = await db.select().from(reviewsTable);
    }
    res.json(reviews);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/admin/reviews/:id/approve", requireAdmin, async (req, res) => {
  try {
    const [review] = await db.update(reviewsTable).set({ approved: true }).where(eq(reviewsTable.id, Number(req.params.id))).returning();
    res.json(review);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/admin/reviews/:id/reject", requireAdmin, async (req, res) => {
  try {
    const [review] = await db.update(reviewsTable).set({ approved: false }).where(eq(reviewsTable.id, Number(req.params.id))).returning();
    res.json(review);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.post("/admin/reviews/:id/reply", requireAdmin, async (req, res) => {
  try {
    const { reply } = req.body;
    const [review] = await db.update(reviewsTable).set({ adminReply: reply }).where(eq(reviewsTable.id, Number(req.params.id))).returning();
    res.json(review);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
