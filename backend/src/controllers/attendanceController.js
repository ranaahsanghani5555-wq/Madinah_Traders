import { Attendance } from '../models/Attendance.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, ApiError } from '../utils/apiResponse.js';
import { audit } from '../services/auditService.js';

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

async function myEmployeeId(req) {
  if (!req.user.employee) {
    throw new ApiError('Your account is not linked to an employee record', 400, 'NO_EMPLOYEE');
  }
  return req.user.employee;
}

export const checkIn = asyncHandler(async (req, res) => {
  const employee = await myEmployeeId(req);
  const date = startOfDay();
  let record = await Attendance.findOne({ employee, date });
  if (record && record.checkIn) {
    throw new ApiError('Already checked in today', 409, 'ALREADY_CHECKED_IN');
  }
  const now = new Date();
  if (!record) {
    record = await Attendance.create({ employee, date, checkIn: now, status: 'present', markedBy: req.user._id });
  } else {
    record.checkIn = now;
    record.status = 'present';
    await record.save();
  }
  await audit({ userId: req.user._id, action: 'create', model: 'Attendance', id: record._id, description: 'Check-in', req });
  return created(res, record);
});

export const checkOut = asyncHandler(async (req, res) => {
  const employee = await myEmployeeId(req);
  const date = startOfDay();
  const record = await Attendance.findOne({ employee, date });
  if (!record || !record.checkIn) throw new ApiError('You have not checked in today', 400, 'NOT_CHECKED_IN');
  if (record.checkOut) throw new ApiError('Already checked out today', 409, 'ALREADY_CHECKED_OUT');

  record.checkOut = new Date();
  record.workedHours = Math.round(((record.checkOut - record.checkIn) / 36e5) * 100) / 100;
  if (record.workedHours > 0 && record.workedHours < 4) record.status = 'half-day';
  await record.save();
  await audit({ userId: req.user._id, action: 'update', model: 'Attendance', id: record._id, description: 'Check-out', req });
  return ok(res, record);
});

export const myAttendance = asyncHandler(async (req, res) => {
  const employee = await myEmployeeId(req);
  const filter = { employee };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = startOfDay(req.query.from);
    if (req.query.to) filter.date.$lte = startOfDay(req.query.to);
  }
  const records = await Attendance.find(filter).sort('-date').limit(100);
  const today = await Attendance.findOne({ employee, date: startOfDay() });
  return ok(res, { records, today: today || null });
});

// ── Admin ──────────────────────────────────────────────
export const listAttendance = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(500, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const filter = {};
  if (req.query.employee) filter.employee = req.query.employee;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    filter.date = startOfDay(req.query.date);
  } else if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = startOfDay(req.query.from);
    if (req.query.to) filter.date.$lte = startOfDay(req.query.to);
  }
  const [records, total] = await Promise.all([
    Attendance.find(filter).sort('-date').skip((page - 1) * limit).limit(limit).populate('employee', 'name designation'),
    Attendance.countDocuments(filter),
  ]);
  return ok(res, records, { page, limit, total, pages: Math.ceil(total / limit) });
});

export const upsertAttendance = asyncHandler(async (req, res) => {
  const { employee, date, status, checkIn, checkOut, notes } = req.body;
  const day = startOfDay(date);
  const record = await Attendance.findOneAndUpdate(
    { employee, date: day },
    {
      $set: {
        status,
        notes,
        markedBy: req.user._id,
        ...(checkIn ? { checkIn: new Date(checkIn) } : {}),
        ...(checkOut ? { checkOut: new Date(checkOut) } : {}),
      },
    },
    { new: true, upsert: true }
  );
  if (record.checkIn && record.checkOut) {
    record.workedHours = Math.round(((record.checkOut - record.checkIn) / 36e5) * 100) / 100;
    await record.save();
  }
  await audit({ userId: req.user._id, action: 'update', model: 'Attendance', id: record._id, description: 'Admin attendance edit', req });
  return ok(res, record);
});
