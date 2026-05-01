import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { customersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken } from "../lib/auth";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

function formatCustomer(c: typeof customersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = c;
  return rest;
}

router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ message: "Name, email and password are required" });
      return;
    }
    const existing = await db.select().from(customersTable).where(eq(customersTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const [customer] = await db.insert(customersTable).values({ name, email, passwordHash, phone }).returning();
    const token = signToken({ id: customer.id, isAdmin: customer.isAdmin });
    res.status(201).json({ token, customer: formatCustomer(customer), isAdmin: customer.isAdmin });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [customer] = await db.select().from(customersTable).where(eq(customersTable.email, email)).limit(1);
    if (!customer || !(await bcrypt.compare(password, customer.passwordHash))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    const token = signToken({ id: customer.id, isAdmin: customer.isAdmin });
    res.json({ token, customer: formatCustomer(customer), isAdmin: customer.isAdmin });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Login failed" });
  }
});

router.post("/auth/logout", (_req, res) => {
  res.json({ message: "Logged out" });
});

router.get("/auth/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, req.userId!)).limit(1);
    if (!customer) { res.status(404).json({ message: "Not found" }); return; }
    res.json(formatCustomer(customer));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

router.put("/auth/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, phone, addresses } = req.body;
    const [updated] = await db.update(customersTable)
      .set({ name, phone, addresses })
      .where(eq(customersTable.id, req.userId!))
      .returning();
    res.json(formatCustomer(updated));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

export default router;
