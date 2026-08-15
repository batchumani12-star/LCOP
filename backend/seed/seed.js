require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Product = require("../src/models/Product");

const weddingCards = [
  { name: "Royal Regalia", code: "RC-101", desc: "Foil-stamped panel with a hand-cut deckle edge.", price: 42, sizes: ["5x7in", "6x8in", "Custom"], gsm: "300 GSM Pearl", moq: 100 },
  { name: "Marigold Bloom", code: "RC-102", desc: "Floral laser-cut sleeve with saffron accents.", price: 35, sizes: ["5x7in", "6x8in"], gsm: "250 GSM Shimmer", moq: 100 },
  { name: "Midnight Zari", code: "RC-103", desc: "Zari thread border on ink-black stock.", price: 58, sizes: ["6x8in", "Custom"], gsm: "320 GSM Velvet", moq: 50 },
  { name: "Ivory Script", code: "RC-104", desc: "Copperplate engraving, single fold.", price: 28, sizes: ["5x7in"], gsm: "220 GSM Matte", moq: 100 },
  { name: "Peacock Panel", code: "RC-105", desc: "Three-panel gatefold with a hand-embossed motif.", price: 49, sizes: ["6x8in", "Custom"], gsm: "300 GSM Pearl", moq: 50 },
  { name: "Rosewood Letterpress", code: "RC-106", desc: "Deep letterpress impression on cotton paper.", price: 39, sizes: ["5x7in", "6x8in"], gsm: "270 GSM Cotton", moq: 100 },
  { name: "Sapphire Thread", code: "RC-107", desc: "Navy card with silver-thread edge binding.", price: 33, sizes: ["5x7in"], gsm: "250 GSM Shimmer", moq: 100 },
  { name: "Champagne Filigree", code: "RC-108", desc: "Laser-cut filigree overlay, champagne base.", price: 46, sizes: ["6x8in", "Custom"], gsm: "300 GSM Pearl", moq: 50 },
];

const printingCatalogue = [
  { cat: "Pamphlets", items: ["Product Launch Pamphlet", "Restaurant Menu Pamphlet", "Real Estate Pamphlet", "Clinic Info Pamphlet", "School Admission Pamphlet"], base: 5, gsm: "130 GSM" },
  { cat: "Brochures", items: ["Corporate Tri-fold Brochure", "Travel Agency Brochure", "Product Catalogue Brochure", "Hotel Amenities Brochure", "NGO Awareness Brochure"], base: 6.5, gsm: "170 GSM" },
  { cat: "Business Cards", items: ["Matte Business Card", "Glossy Business Card", "Spot-UV Business Card", "Kraft Business Card", "Foil Edge Business Card"], base: 1.2, gsm: "300 GSM" },
  { cat: "Flyers", items: ["A4 Promo Flyer", "A5 Sale Flyer", "Event Announcement Flyer", "Restaurant Offer Flyer", "Gym Membership Flyer"], base: 2.1, gsm: "130 GSM" },
  { cat: "Posters", items: ["Event Poster A2", "Movie Style Poster A1", "Motivational Wall Poster"], base: 9, gsm: "170 GSM" },
  { cat: "Letterheads", items: ["Corporate Letterhead", "Law Firm Letterhead", "Clinic Letterhead"], base: 3, gsm: "100 GSM" },
];

async function seed() {
  await connectDB();

  if (process.argv.includes("--destroy")) {
    await User.deleteMany();
    await Product.deleteMany();
    console.log("All data destroyed.");
    return mongoose.disconnect();
  }

  await User.deleteMany();
  await Product.deleteMany();

  const adminPasswordHash = await User.hashPassword("Admin@123");
  const userPasswordHash = await User.hashPassword("User@123");

  const admin = await User.create({
    name: "LCOP Admin",
    email: "admin@example.com",
    phone: "9999900000",
    passwordHash: adminPasswordHash,
    role: "ADMIN",
  });

  await User.create({
    name: "Demo Customer",
    email: "user@example.com",
    phone: "9999900001",
    passwordHash: userPasswordHash,
    role: "USER",
  });

  const weddingDocs = weddingCards.map((c, i) => ({
    name: c.name,
    code: c.code,
    category: "Wedding Cards",
    productType: "WEDDING_CARD",
    description: c.desc,
    price: c.price,
    images: [`https://picsum.photos/seed/lcop-wedding-${i}/600/800`],
    sizes: c.sizes,
    paperType: "Premium cardstock",
    gsm: c.gsm,
    printingType: "Foil / Letterpress",
    quantityOptions: [50, 100, 250, 500],
    minimumOrderQuantity: c.moq,
    customizationAvailable: true,
    deliveryInfo: "7-10 business days",
    featured: i < 3,
    available: true,
  }));

  const printingDocs = [];
  printingCatalogue.forEach((group) => {
    group.items.forEach((name, i) => {
      printingDocs.push({
        name,
        code: `${group.cat.slice(0, 2).toUpperCase()}-${group.cat.length}${i}${Math.floor(Math.random() * 90 + 10)}`,
        category: group.cat,
        productType: "PRINTING_PRODUCT",
        description: `${name} printed on ${group.gsm} stock, single or double side.`,
        price: Number((group.base + i * 0.4).toFixed(2)),
        images: [`https://picsum.photos/seed/lcop-${group.cat}-${i}/600/600`],
        sizes: ["A4", "A5", "Custom"],
        paperType: "Art paper",
        gsm: group.gsm,
        printingType: "Single Side / Double Side",
        quantityOptions: [100, 250, 500, 1000],
        minimumOrderQuantity: 100,
        customizationAvailable: true,
        deliveryInfo: "5-7 business days",
        featured: i === 0,
        available: true,
      });
    });
  });

  await Product.insertMany([...weddingDocs, ...printingDocs]);

  console.log("Seed complete:");
  console.log(`  Admin login   -> admin@example.com / Admin@123`);
  console.log(`  Customer login -> user@example.com / User@123`);
  console.log(`  ${weddingDocs.length} wedding cards, ${printingDocs.length} printing products created.`);
  console.log("IMPORTANT: change these demo credentials before deploying to production.");

  return mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
