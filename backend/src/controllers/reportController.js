import { Sale } from '../models/Sale.js';
import { Purchase } from '../models/Purchase.js';
import { Expense } from '../models/Expense.js';
import { Product } from '../models/Product.js';
import { Customer } from '../models/Customer.js';
import { Supplier } from '../models/Supplier.js';
import { Payment } from '../models/Payment.js';
import { Distribution } from '../models/Distribution.js';
import { Attendance } from '../models/Attendance.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { toCSV, sendCSV } from '../utils/csv.js';

function dateRange(req) {
  const filter = {};
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) {
      const to = new Date(req.query.to);
      to.setHours(23, 59, 59, 999);
      filter.date.$lte = to;
    }
  }
  return filter;
}

const approved = { status: 'approved', isDeleted: { $ne: true } };

function maybeCSV(req, res, rows, columns, name) {
  if (req.query.format === 'csv') {
    return sendCSV(res, `${name}.csv`, toCSV(rows, columns));
  }
  return null;
}

// ── Sales ────────────────────────────────────────────────
export const salesReport = asyncHandler(async (req, res) => {
  const sales = await Sale.find({ ...approved, ...dateRange(req) })
    .populate('customer', 'name')
    .sort('-date');
  const totals = sales.reduce(
    (a, s) => ({
      revenue: a.revenue + s.grandTotal,
      paid: a.paid + s.paidAmount,
      due: a.due + s.dueAmount,
    }),
    { revenue: 0, paid: 0, due: 0 }
  );
  const rows = sales.map((s) => ({
    invoiceNo: s.invoiceNo,
    date: s.date?.toISOString().slice(0, 10),
    customer: s.customer?.name || '',
    grandTotal: s.grandTotal,
    paid: s.paidAmount,
    due: s.dueAmount,
    paymentStatus: s.paymentStatus,
  }));
  const csv = maybeCSV(req, res, rows, [
    { key: 'invoiceNo', header: 'Invoice' },
    { key: 'date', header: 'Date' },
    { key: 'customer', header: 'Customer' },
    { key: 'grandTotal', header: 'Total' },
    { key: 'paid', header: 'Paid' },
    { key: 'due', header: 'Due' },
    { key: 'paymentStatus', header: 'Payment' },
  ], 'sales-report');
  if (csv) return csv;
  return ok(res, { rows, totals, count: sales.length });
});

// ── Purchases ────────────────────────────────────────────
export const purchasesReport = asyncHandler(async (req, res) => {
  const purchases = await Purchase.find({ ...approved, ...dateRange(req) })
    .populate('supplier', 'name')
    .sort('-date');
  const totals = purchases.reduce(
    (a, p) => ({ total: a.total + p.grandTotal, paid: a.paid + p.paidAmount, due: a.due + p.dueAmount }),
    { total: 0, paid: 0, due: 0 }
  );
  const rows = purchases.map((p) => ({
    purchaseNo: p.purchaseNo,
    date: p.date?.toISOString().slice(0, 10),
    supplier: p.supplier?.name || '',
    grandTotal: p.grandTotal,
    paid: p.paidAmount,
    due: p.dueAmount,
  }));
  const csv = maybeCSV(req, res, rows, [
    { key: 'purchaseNo', header: 'Purchase' },
    { key: 'date', header: 'Date' },
    { key: 'supplier', header: 'Supplier' },
    { key: 'grandTotal', header: 'Total' },
    { key: 'paid', header: 'Paid' },
    { key: 'due', header: 'Due' },
  ], 'purchases-report');
  if (csv) return csv;
  return ok(res, { rows, totals, count: purchases.length });
});

// ── Inventory ────────────────────────────────────────────
export const inventoryReport = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true }).populate('category', 'name').sort('name');
  const rows = products.map((p) => ({
    name: p.name,
    sku: p.sku,
    category: p.category?.name || '',
    currentStock: p.currentStock,
    lowStockThreshold: p.lowStockThreshold,
    stockValue: p.currentStock * p.purchasePrice,
    lowStock: p.currentStock <= p.lowStockThreshold ? 'YES' : '',
  }));
  const totalValue = rows.reduce((s, r) => s + r.stockValue, 0);
  const lowCount = rows.filter((r) => r.lowStock).length;
  const csv = maybeCSV(req, res, rows, [
    { key: 'name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    { key: 'category', header: 'Category' },
    { key: 'currentStock', header: 'Stock' },
    { key: 'lowStockThreshold', header: 'Threshold' },
    { key: 'stockValue', header: 'Stock Value' },
    { key: 'lowStock', header: 'Low?' },
  ], 'inventory-report');
  if (csv) return csv;
  return ok(res, { rows, totalValue, lowCount, count: rows.length });
});

// ── Profit (revenue − COGS − expenses) ───────────────────
export const profitReport = asyncHandler(async (req, res) => {
  const range = dateRange(req);
  const sales = await Sale.find({ ...approved, ...range });
  const expenses = await Expense.find({ ...approved, ...range });

  const revenue = sales.reduce((s, x) => s + x.grandTotal, 0);

  // COGS = sum over sold items of quantity * product.purchasePrice (current cost, MVP).
  const productIds = [...new Set(sales.flatMap((s) => s.items.map((i) => String(i.product))))];
  const products = await Product.find({ _id: { $in: productIds } }).select('purchasePrice');
  const costMap = Object.fromEntries(products.map((p) => [String(p._id), p.purchasePrice]));
  const cogs = sales.reduce(
    (sum, s) => sum + s.items.reduce((a, i) => a + i.quantity * (costMap[String(i.product)] || 0), 0),
    0
  );
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - totalExpenses;

  return ok(res, { revenue, cogs, grossProfit, expenses: totalExpenses, netProfit, salesCount: sales.length });
});

// ── Receivables ──────────────────────────────────────────
export const receivablesReport = asyncHandler(async (req, res) => {
  const customers = await Customer.find({ currentBalance: { $gt: 0 } }).sort('-currentBalance');
  const rows = customers.map((c) => ({ name: c.name, shopName: c.shopName || '', phone: c.phone || '', receivable: c.currentBalance, creditLimit: c.creditLimit }));
  const total = rows.reduce((s, r) => s + r.receivable, 0);
  const csv = maybeCSV(req, res, rows, [
    { key: 'name', header: 'Customer' },
    { key: 'shopName', header: 'Shop' },
    { key: 'phone', header: 'Phone' },
    { key: 'receivable', header: 'Receivable' },
    { key: 'creditLimit', header: 'Credit Limit' },
  ], 'receivables-report');
  if (csv) return csv;
  return ok(res, { rows, total, count: rows.length });
});

// ── Payables ─────────────────────────────────────────────
export const payablesReport = asyncHandler(async (req, res) => {
  const suppliers = await Supplier.find({ currentBalance: { $gt: 0 } }).sort('-currentBalance');
  const rows = suppliers.map((s) => ({ name: s.name, contactPerson: s.contactPerson || '', phone: s.phone || '', payable: s.currentBalance }));
  const total = rows.reduce((s, r) => s + r.payable, 0);
  const csv = maybeCSV(req, res, rows, [
    { key: 'name', header: 'Supplier' },
    { key: 'contactPerson', header: 'Contact' },
    { key: 'phone', header: 'Phone' },
    { key: 'payable', header: 'Payable' },
  ], 'payables-report');
  if (csv) return csv;
  return ok(res, { rows, total, count: rows.length });
});

// ── Expenses ─────────────────────────────────────────────
export const expensesReport = asyncHandler(async (req, res) => {
  const expenses = await Expense.find({ ...approved, ...dateRange(req) }).sort('-date');
  const byCategory = {};
  for (const e of expenses) byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  const rows = expenses.map((e) => ({ expenseNo: e.expenseNo, date: e.date?.toISOString().slice(0, 10), category: e.category, amount: e.amount, method: e.method }));
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const csv = maybeCSV(req, res, rows, [
    { key: 'expenseNo', header: 'Expense' },
    { key: 'date', header: 'Date' },
    { key: 'category', header: 'Category' },
    { key: 'amount', header: 'Amount' },
    { key: 'method', header: 'Method' },
  ], 'expenses-report');
  if (csv) return csv;
  return ok(res, { rows, byCategory, total, count: expenses.length });
});

// ── Attendance ───────────────────────────────────────────
export const attendanceReport = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(req.query.to);
  }
  const records = await Attendance.find(filter).populate('employee', 'name').sort('-date');
  const rows = records.map((r) => ({
    employee: r.employee?.name || '',
    date: r.date?.toISOString().slice(0, 10),
    status: r.status,
    workedHours: r.workedHours,
  }));
  const summary = {};
  for (const r of records) {
    const k = r.employee?.name || 'Unknown';
    summary[k] = summary[k] || { present: 0, absent: 0, leave: 0, 'half-day': 0, hours: 0 };
    summary[k][r.status] = (summary[k][r.status] || 0) + 1;
    summary[k].hours += r.workedHours || 0;
  }
  const csv = maybeCSV(req, res, rows, [
    { key: 'employee', header: 'Employee' },
    { key: 'date', header: 'Date' },
    { key: 'status', header: 'Status' },
    { key: 'workedHours', header: 'Hours' },
  ], 'attendance-report');
  if (csv) return csv;
  return ok(res, { rows, summary, count: records.length });
});

// ── Dashboards ───────────────────────────────────────────
export const adminDashboard = asyncHandler(async (req, res) => {
  const now = new Date();
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [salesToday, salesMonth, pendingCounts, lowStock, recvAgg, payAgg, recentSales] = await Promise.all([
    Sale.aggregate([{ $match: { ...approved, date: { $gte: startToday } } }, { $group: { _id: null, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } }]),
    Sale.aggregate([{ $match: { ...approved, date: { $gte: startMonth } } }, { $group: { _id: null, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } }]),
    countPending(),
    Product.countDocuments({ isActive: true, $expr: { $lte: ['$currentStock', '$lowStockThreshold'] } }),
    Customer.aggregate([{ $match: { currentBalance: { $gt: 0 } } }, { $group: { _id: null, total: { $sum: '$currentBalance' } } }]),
    Supplier.aggregate([{ $match: { currentBalance: { $gt: 0 } } }, { $group: { _id: null, total: { $sum: '$currentBalance' } } }]),
    Sale.find(approved).populate('customer', 'name').sort('-createdAt').limit(5),
  ]);

  // 7-day revenue trend
  const sevenAgo = new Date(startToday);
  sevenAgo.setDate(sevenAgo.getDate() - 6);
  const trendAgg = await Sale.aggregate([
    { $match: { ...approved, date: { $gte: sevenAgo } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, total: { $sum: '$grandTotal' } } },
    { $sort: { _id: 1 } },
  ]);
  const trend = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(sevenAgo);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    trend.push({ date: key, total: trendAgg.find((t) => t._id === key)?.total || 0 });
  }

  return ok(res, {
    salesToday: { total: salesToday[0]?.total || 0, count: salesToday[0]?.count || 0 },
    salesMonth: { total: salesMonth[0]?.total || 0, count: salesMonth[0]?.count || 0 },
    pendingApprovals: pendingCounts,
    lowStock,
    receivables: recvAgg[0]?.total || 0,
    payables: payAgg[0]?.total || 0,
    recentSales: recentSales.map((s) => ({ invoiceNo: s.invoiceNo, customer: s.customer?.name, total: s.grandTotal, date: s.date })),
    revenueTrend: trend,
  });
});

async function countPending() {
  const [s, p, d, o, pay, exp] = await Promise.all([
    Sale.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
    Purchase.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
    (await import('../models/Distribution.js')).Distribution.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
    (await import('../models/Order.js')).Order.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
    (await import('../models/Payment.js')).Payment.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
    Expense.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
  ]);
  return s + p + d + o + pay + exp;
}

export const myDashboard = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const startMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [mySalesMonth, myPending, todayAttendance] = await Promise.all([
    Sale.aggregate([{ $match: { submittedBy: me, status: 'approved', isDeleted: { $ne: true }, date: { $gte: startMonth } } }, { $group: { _id: null, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } }]),
    Sale.countDocuments({ submittedBy: me, status: 'pending', isDeleted: { $ne: true } }),
    attendanceToday(req),
  ]);
  return ok(res, {
    mySalesMonth: { total: mySalesMonth[0]?.total || 0, count: mySalesMonth[0]?.count || 0 },
    myPending,
    attendanceToday: todayAttendance,
  });
});

async function attendanceToday(req) {
  if (!req.user.employee) return null;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const rec = await Attendance.findOne({ employee: req.user.employee, date: d });
  return rec ? { status: rec.status, checkIn: rec.checkIn, checkOut: rec.checkOut } : null;
}

// ── Party statement (ledger for one customer or supplier) ──────────────
// Invoices/distributions are debits (they owe / we owe more), payments are
// credits. Running balance starts at the account's opening balance and, with
// every settlement recorded as a Payment doc, reconciles to currentBalance.
export const partyStatement = asyncHandler(async (req, res) => {
  const { party, model } = req.query;
  if (!party || !['Customer', 'Supplier'].includes(model)) {
    return res.status(400).json({ success: false, error: { message: 'party and model (Customer|Supplier) are required' } });
  }

  const entries = [];
  let account;
  if (model === 'Customer') {
    account = await Customer.findById(party).lean();
    if (!account) return res.status(404).json({ success: false, error: { message: 'Customer not found' } });
    const sales = await Sale.find({ ...approved, customer: party }).select('invoiceNo grandTotal date').lean();
    sales.forEach((s) => entries.push({ date: s.date, type: 'Sale', ref: s.invoiceNo, debit: s.grandTotal, credit: 0 }));
    const dists = await Distribution.find({ ...approved, customer: party, billed: true }).select('distributionNo grandTotal date').lean();
    dists.forEach((d) => entries.push({ date: d.date, type: 'Distribution', ref: d.distributionNo, debit: d.grandTotal, credit: 0 }));
    const pays = await Payment.find({ ...approved, type: 'received', 'party.id': party }).select('paymentNo amount date method').lean();
    pays.forEach((p) => entries.push({ date: p.date, type: 'Payment', ref: p.paymentNo, debit: 0, credit: p.amount, method: p.method }));
  } else {
    account = await Supplier.findById(party).lean();
    if (!account) return res.status(404).json({ success: false, error: { message: 'Supplier not found' } });
    const purchases = await Purchase.find({ ...approved, supplier: party }).select('purchaseNo grandTotal date').lean();
    purchases.forEach((p) => entries.push({ date: p.date, type: 'Purchase', ref: p.purchaseNo, debit: p.grandTotal, credit: 0 }));
    const pays = await Payment.find({ ...approved, type: 'paid', 'party.id': party }).select('paymentNo amount date method').lean();
    pays.forEach((p) => entries.push({ date: p.date, type: 'Payment', ref: p.paymentNo, debit: 0, credit: p.amount, method: p.method }));
  }

  // Running balance across ALL entries (so the window opening is correct).
  entries.sort((a, b) => new Date(a.date) - new Date(b.date));
  const openingBalance = account.openingBalance || 0;
  let bal = openingBalance;
  const all = entries.map((e) => {
    bal += e.debit - e.credit;
    return { ...e, balance: bal };
  });

  // Optional display window — keep balances, just slice the rows.
  const fromD = req.query.from ? new Date(req.query.from) : null;
  const toD = req.query.to ? (() => { const d = new Date(req.query.to); d.setHours(23, 59, 59, 999); return d; })() : null;
  let opening = openingBalance;
  let rows = all;
  if (fromD || toD) {
    const before = all.filter((e) => fromD && new Date(e.date) < fromD);
    opening = openingBalance + before.reduce((s, e) => s + e.debit - e.credit, 0);
    rows = all.filter((e) => (!fromD || new Date(e.date) >= fromD) && (!toD || new Date(e.date) <= toD));
  }

  const closing = rows.length ? rows[rows.length - 1].balance : opening;
  const data = {
    party: { id: account._id, name: account.name, phone: account.phone, model, currentBalance: account.currentBalance },
    opening,
    rows,
    totals: {
      debit: rows.reduce((s, e) => s + e.debit, 0),
      credit: rows.reduce((s, e) => s + e.credit, 0),
      closing,
    },
  };

  if (req.query.format === 'csv') {
    const csvRows = rows.map((r) => ({
      date: new Date(r.date).toISOString().slice(0, 10),
      type: r.type,
      ref: r.ref || '',
      debit: r.debit || '',
      credit: r.credit || '',
      balance: r.balance,
    }));
    return sendCSV(res, `statement-${account.name}.csv`, toCSV(csvRows, ['date', 'type', 'ref', 'debit', 'credit', 'balance']));
  }
  return ok(res, data);
});
