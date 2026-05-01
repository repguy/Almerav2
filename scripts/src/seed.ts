import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import bcrypt from "bcryptjs";
import * as schema from "../../lib/db/src/schema/index.js";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function seed() {
  console.log("Seeding database...");

  // Admin user
  const passwordHash = await bcrypt.hash("admin123", 10);
  const existingAdmin = await db.select().from(schema.customersTable).limit(1);
  if (existingAdmin.length === 0) {
    await db.insert(schema.customersTable).values({
      name: "Store Admin",
      email: "admin@store.com",
      passwordHash,
      phone: "03001234567",
      isAdmin: true,
    }).onConflictDoNothing();

    await db.insert(schema.customersTable).values({
      name: "Ayesha Khan",
      email: "ayesha@example.com",
      passwordHash: await bcrypt.hash("test1234", 10),
      phone: "03331234567",
      tags: ["vip"],
      isAdmin: false,
    }).onConflictDoNothing();

    await db.insert(schema.customersTable).values({
      name: "Fatima Ali",
      email: "fatima@example.com",
      passwordHash: await bcrypt.hash("test1234", 10),
      phone: "03221234567",
      tags: [],
      isAdmin: false,
    }).onConflictDoNothing();
  }

  // Categories
  const existingCats = await db.select().from(schema.categoriesTable);
  if (existingCats.length === 0) {
    const [kurtas] = await db.insert(schema.categoriesTable).values({ name: "Kurtas", slug: "kurtas", image: "https://images.unsplash.com/photo-1583391733956-62afe10ac4bf?w=400" }).returning();
    const [dupatta] = await db.insert(schema.categoriesTable).values({ name: "Dupatta & Scarves", slug: "dupatta-scarves", image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400" }).returning();
    const [suits] = await db.insert(schema.categoriesTable).values({ name: "Lawn Suits", slug: "lawn-suits", image: "https://images.unsplash.com/photo-1571513801977-33a7bfec3eb8?w=400" }).returning();
    const [accessories] = await db.insert(schema.categoriesTable).values({ name: "Accessories", slug: "accessories", image: "https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?w=400" }).returning();

    // Products
    await db.insert(schema.productsTable).values([
      {
        name: "Terracotta Embroidered Kurta",
        description: "A beautiful hand-embroidered kurta in warm terracotta tones. Perfect for festive and casual occasions. Made with premium cotton fabric for ultimate comfort.",
        price: "3499",
        salePrice: "2799",
        stock: 45,
        images: [
          "https://images.unsplash.com/photo-1583391733956-62afe10ac4bf?w=600",
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
        ],
        categoryId: kurtas.id,
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        colors: ["Terracotta", "Ivory", "Rust"],
        isFeatured: true,
        isOnSale: true,
      },
      {
        name: "Classic Ivory Lawn Kurta",
        description: "Minimalist ivory kurta with delicate thread work. A timeless wardrobe staple.",
        price: "2200",
        stock: 30,
        images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600"],
        categoryId: kurtas.id,
        sizes: ["S", "M", "L", "XL"],
        colors: ["Ivory", "Cream"],
        isFeatured: true,
        isOnSale: false,
      },
      {
        name: "Floral Printed Lawn 3-Piece Suit",
        description: "Complete unstitched 3-piece lawn suit with floral print. Includes shirt, dupatta, and trouser fabric.",
        price: "4800",
        salePrice: "3900",
        stock: 20,
        images: ["https://images.unsplash.com/photo-1571513801977-33a7bfec3eb8?w=600"],
        categoryId: suits.id,
        sizes: ["3 Meters"],
        colors: ["Pink Floral", "Blue Floral", "Yellow Floral"],
        isFeatured: true,
        isOnSale: true,
      },
      {
        name: "Silk Dupatta - Terracotta",
        description: "Luxurious pure silk dupatta in warm terracotta shade with gold zari border.",
        price: "1800",
        stock: 60,
        images: ["https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600"],
        categoryId: dupatta.id,
        sizes: ["2.5 Meters"],
        colors: ["Terracotta", "Beige", "Sand"],
        isFeatured: false,
        isOnSale: false,
      },
      {
        name: "Cotton Hand Block Printed Kurta",
        description: "Artisan hand block printed kurta using natural dyes. Sustainable and stylish.",
        price: "2800",
        stock: 25,
        images: ["https://images.unsplash.com/photo-1583391733956-62afe10ac4bf?w=600"],
        categoryId: kurtas.id,
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Indigo", "Terracotta", "Sage"],
        isFeatured: true,
        isOnSale: false,
      },
      {
        name: "Festive Collection Embroidered Suit",
        description: "Heavy embroidered festive suit perfect for weddings and parties.",
        price: "8500",
        salePrice: "6800",
        stock: 12,
        images: ["https://images.unsplash.com/photo-1571513801977-33a7bfec3eb8?w=600"],
        categoryId: suits.id,
        sizes: ["S", "M", "L"],
        colors: ["Maroon", "Navy Blue", "Forest Green"],
        isFeatured: true,
        isOnSale: true,
      },
      {
        name: "Pearl Necklace Set",
        description: "Elegant freshwater pearl necklace set with matching earrings.",
        price: "1500",
        stock: 40,
        images: ["https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?w=600"],
        categoryId: accessories.id,
        sizes: ["One Size"],
        colors: ["White", "Cream"],
        isFeatured: false,
        isOnSale: false,
      },
      {
        name: "Embroidered Stole",
        description: "Gorgeous embroidered stole in earth tones, versatile styling options.",
        price: "1200",
        salePrice: "900",
        stock: 50,
        images: ["https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600"],
        categoryId: dupatta.id,
        sizes: ["2 Meters"],
        colors: ["Beige", "Sand", "Olive"],
        isFeatured: false,
        isOnSale: true,
      },
    ]);

    console.log("Products seeded ✓");
  }

  // Payment settings
  const existingPayment = await db.select().from(schema.paymentSettingsTable);
  if (existingPayment.length === 0) {
    await db.insert(schema.paymentSettingsTable).values([
      {
        type: "easypaisa",
        accountName: "Store Payments",
        accountNumber: "0300-1234567",
        isActive: true,
      },
      {
        type: "jazzcash",
        accountName: "Store Payments",
        accountNumber: "0311-7654321",
        isActive: true,
      },
      {
        type: "bank",
        accountName: "Store Pvt. Ltd.",
        accountNumber: "01234567890123",
        bankName: "HBL",
        iban: "PK36HABB0000000012345678",
        isActive: true,
      },
      {
        type: "cod",
        codFee: "150",
        codEnabled: true,
        isActive: true,
      },
    ]);
    console.log("Payment settings seeded ✓");
  }

  // Announcement
  const existingAnn = await db.select().from(schema.announcementsTable);
  if (existingAnn.length === 0) {
    await db.insert(schema.announcementsTable).values({
      text: "🎉 Free shipping on orders above Rs. 3000! Use code WELCOME10 for 10% off your first order.",
      isActive: true,
      bgColor: "#C4714A",
      textColor: "#ffffff",
    });
    console.log("Announcement seeded ✓");
  }

  // Coupons
  const existingCoupons = await db.select().from(schema.couponsTable);
  if (existingCoupons.length === 0) {
    await db.insert(schema.couponsTable).values([
      { code: "WELCOME10", type: "percent_off", value: "10", isActive: true },
      { code: "FLAT200", type: "flat_off", value: "200", minOrderAmount: "2000", isActive: true },
      { code: "SUMMER20", type: "percent_off", value: "20", minOrderAmount: "3000", isActive: true },
    ]);
    console.log("Coupons seeded ✓");
  }

  // Ad Platforms (disconnected by default)
  const existingAds = await db.select().from(schema.adPlatformsTable);
  if (existingAds.length === 0) {
    await db.insert(schema.adPlatformsTable).values([
      {
        platform: "facebook",
        isConnected: false,
        totalSpend: "0",
        totalImpressions: 0,
        totalClicks: 0,
        totalConversions: 0,
        roas: "0",
      },
      {
        platform: "google",
        isConnected: false,
        totalSpend: "0",
        totalImpressions: 0,
        totalClicks: 0,
        totalConversions: 0,
        roas: "0",
      },
      {
        platform: "tiktok",
        isConnected: false,
        totalSpend: "0",
        totalImpressions: 0,
        totalClicks: 0,
        totalConversions: 0,
        roas: "0",
      },
    ]);
    console.log("Ad platforms seeded ✓");
  }

  console.log("Seeding complete! Admin: admin@store.com / admin123");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
