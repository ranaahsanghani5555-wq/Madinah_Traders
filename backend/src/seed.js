/**
 * Seed routine. Two entry points:
 *   - seedDatabase(): reusable; clears owned collections and repopulates demo data.
 *   - CLI (`npm run seed` / `seed:mem`): connects, seeds, exits.
 *
 * Auto-runs on boot when using the ephemeral in-memory dev DB (see server.js),
 * so `npm run dev:mem` always has fresh demo data + working logins.
 *
 * Stock is seeded through the ledger (stockService) so Product.currentStock
 * always reconciles with the sum of StockMovement directions (DoD requirement).
 */
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { User } from './models/User.js';
import { Employee } from './models/Employee.js';
import { Category } from './models/Category.js';
import { Supplier } from './models/Supplier.js';
import { Customer } from './models/Customer.js';
import { Product } from './models/Product.js';
import { StockMovement } from './models/StockMovement.js';
import { Counter } from './models/Counter.js';
import { Settings } from './models/Settings.js';
import { Sale } from './models/Sale.js';
import { Notification } from './models/Notification.js';
import { applyMovement } from './services/stockService.js';
import { computeTotals } from './utils/totals.js';
import { nextNumber } from './services/numberService.js';

export async function seedDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Employee.deleteMany({}),
    Category.deleteMany({}),
    Supplier.deleteMany({}),
    Customer.deleteMany({}),
    Product.deleteMany({}),
    StockMovement.deleteMany({}),
    Counter.deleteMany({}),
    Settings.deleteMany({}),
    Sale.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // ── Settings singleton ────────────────────────────────
  await Settings.create({});

  // ── Users + linked employee ───────────────────────────
  const admin = new User({
    name: 'System Admin',
    email: 'admin@madinatraders.com',
    phone: '0300-0000000',
    role: 'admin',
  });
  await admin.setPassword('Admin@123');
  await admin.save();

  const employeeUser = new User({
    name: 'Demo Employee',
    email: 'employee@madinatraders.com',
    phone: '0300-1111111',
    role: 'user',
  });
  await employeeUser.setPassword('User@123');
  await employeeUser.save();

  const employee = await Employee.create({
    name: 'Demo Employee',
    fatherName: 'Abdullah',
    cnic: '35201-1234567-1',
    phone: '0300-1111111',
    email: 'employee@madinatraders.com',
    designation: 'Sales Officer',
    department: 'Sales',
    salary: 60000,
    joiningDate: new Date('2024-01-15'),
    user: employeeUser._id,
  });
  employeeUser.employee = employee._id;
  await employeeUser.save();

  // ── Categories ────────────────────────────────────────
  const [grocery, beverages, household] = await Category.create([
    { name: 'Grocery', description: 'Staple food items' },
    { name: 'Beverages', description: 'Drinks and juices' },
    { name: 'Household', description: 'Cleaning & home supplies' },
  ]);

  // ── Suppliers ─────────────────────────────────────────
  const [s1, s2, s3] = await Supplier.create([
    { name: 'Karachi Wholesale Co', contactPerson: 'Imran', phone: '021-111', city: 'Karachi', openingBalance: 0 },
    { name: 'Lahore Distributors', contactPerson: 'Bilal', phone: '042-222', city: 'Lahore', openingBalance: 50000 },
    { name: 'Faisalabad Traders', contactPerson: 'Usman', phone: '041-333', city: 'Faisalabad', openingBalance: 0 },
  ]);

  // ── Customers ─────────────────────────────────────────
  await Customer.create([
    { name: 'Ali Store', shopName: 'Ali General Store', phone: '0301-1', city: 'Karachi', type: 'retail', creditLimit: 50000 },
    { name: 'Hassan Mart', shopName: 'Hassan Super Mart', phone: '0301-2', city: 'Karachi', type: 'wholesale', creditLimit: 200000 },
    { name: 'Zain Distributors', phone: '0301-3', city: 'Hyderabad', type: 'distributor', creditLimit: 500000, openingBalance: 15000 },
    { name: 'Bismillah Kiryana', shopName: 'Bismillah Kiryana', phone: '0301-4', city: 'Karachi', type: 'retail' },
    { name: 'Madina Cash & Carry', shopName: 'Madina C&C', phone: '0301-5', city: 'Karachi', type: 'wholesale', creditLimit: 300000 },
  ]);

  // ── Products (varied stock; some below threshold) ─────
  const productDefs = [
    { name: 'Basmati Rice 5kg', sku: 'RICE-5KG', category: grocery, supplier: s1, unit: 'box', purchasePrice: 1200, salePrice: 1450, stock: 120, lowStockThreshold: 20 },
    { name: 'Sugar 1kg', sku: 'SUGAR-1KG', category: grocery, supplier: s1, unit: 'kg', purchasePrice: 140, salePrice: 165, stock: 8, lowStockThreshold: 25 },
    { name: 'Cooking Oil 5L', sku: 'OIL-5L', category: grocery, supplier: s2, unit: 'box', purchasePrice: 2400, salePrice: 2700, stock: 45, lowStockThreshold: 15 },
    { name: 'Wheat Flour 10kg', sku: 'FLOUR-10KG', category: grocery, supplier: s3, unit: 'box', purchasePrice: 950, salePrice: 1100, stock: 5, lowStockThreshold: 10 },
    { name: 'Tea 950g', sku: 'TEA-950', category: beverages, supplier: s2, unit: 'pcs', purchasePrice: 1300, salePrice: 1550, stock: 60, lowStockThreshold: 12 },
    { name: 'Soft Drink 1.5L', sku: 'DRINK-1.5L', category: beverages, supplier: s1, unit: 'pcs', purchasePrice: 90, salePrice: 120, stock: 200, lowStockThreshold: 50 },
    { name: 'Mineral Water 6-pack', sku: 'WATER-6PK', category: beverages, supplier: s3, unit: 'carton', purchasePrice: 300, salePrice: 380, stock: 3, lowStockThreshold: 10 },
    { name: 'Dish Wash Liquid 500ml', sku: 'DISH-500', category: household, supplier: s2, unit: 'pcs', purchasePrice: 180, salePrice: 230, stock: 75, lowStockThreshold: 20 },
    { name: 'Laundry Detergent 1kg', sku: 'DET-1KG', category: household, supplier: s1, unit: 'pcs', purchasePrice: 350, salePrice: 430, stock: 0, lowStockThreshold: 15 },
    { name: 'Tissue Box', sku: 'TISSUE-BX', category: household, supplier: s3, unit: 'pcs', purchasePrice: 110, salePrice: 150, stock: 90, lowStockThreshold: 25 },
  ];

  for (const def of productDefs) {
    const product = await Product.create({
      name: def.name,
      sku: def.sku,
      category: def.category._id,
      supplier: def.supplier._id,
      unit: def.unit,
      purchasePrice: def.purchasePrice,
      salePrice: def.salePrice,
      lowStockThreshold: def.lowStockThreshold,
    });
    if (def.stock > 0) {
      await applyMovement({
        product: product._id,
        type: 'opening',
        direction: 'in',
        quantity: def.stock,
        refModel: 'Opening',
        createdBy: admin._id,
        note: 'Opening stock (seed)',
      });
    }
  }

  // ── A couple of PENDING, employee-submitted sales (demo the approval queue) ──
  const rice = await Product.findOne({ sku: 'RICE-5KG' });
  const oil = await Product.findOne({ sku: 'OIL-5L' });
  const [aliStore, hassanMart] = await Customer.find().limit(2);

  const pendingSales = [
    { customer: aliStore._id, items: [{ product: rice._id, quantity: 6, unitPrice: rice.salePrice }] },
    { customer: hassanMart._id, items: [{ product: oil._id, quantity: 4, unitPrice: oil.salePrice }], paidAmount: 5000 },
  ];
  for (const ps of pendingSales) {
    const totals = computeTotals(ps);
    const invoiceNo = await nextNumber('INV');
    const sale = await Sale.create({
      ...ps,
      ...totals,
      invoiceNo,
      status: 'pending',
      submittedBy: employeeUser._id,
      submittedAt: new Date(),
    });
    await Notification.create({
      recipient: admin._id,
      role: 'admin',
      type: 'approval-request',
      title: 'New Sale pending approval',
      message: `${employeeUser.name} submitted sale ${sale.invoiceNo}.`,
      ref: { model: 'Sale', id: sale._id },
    });
  }

  return { admin, employeeUser };
}

export function printCredentials() {
  logger.info('Demo logins:');
  logger.info('  Admin    -> admin@madinatraders.com / Admin@123');
  logger.info('  Employee -> employee@madinatraders.com / User@123');
}

// ── CLI entry ────────────────────────────────────────────
const isCli = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isCli) {
  (async () => {
    try {
      if (process.env.USE_MEMORY_DB === 'true' || process.env.MONGO_URI === 'memory') {
        const { startMemoryMongo } = await import('./config/devMongo.js');
        await startMemoryMongo();
        logger.warn('Seeding the EPHEMERAL in-memory DB — data vanishes when the process exits.');
      }
      await connectDB();
      logger.info('Seeding...');
      await seedDatabase();
      printCredentials();
      await disconnectDB();
      await mongoose.connection.close();
      process.exit(0);
    } catch (err) {
      logger.error(err);
      process.exit(1);
    }
  })();
}
