import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const upsertAttendanceSchema = z.object({
  employee: objectId,
  date: z.coerce.date(),
  status: z.enum(['present', 'absent', 'leave', 'half-day']),
  checkIn: z.coerce.date().optional(),
  checkOut: z.coerce.date().optional(),
  notes: z.string().optional(),
});
