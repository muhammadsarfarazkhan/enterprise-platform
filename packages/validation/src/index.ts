import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'DEALER', 'TECHNICIAN', 'CUSTOMER']),
  tenantId: z.string().cuid(),
});

export const createBookingSchema = z.object({
  customerId: z.string().cuid(),
  dealerId: z.string().cuid().optional(),
  technicianId: z.string().cuid().optional(),
  scheduledDate: z.coerce.date(),
  notes: z.string().max(2000).optional(),
});

export const updateJobStatusSchema = z.object({
  status: z.enum(['ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'STARTED', 'COMPLETED', 'CANCELLED']),
  notes: z.string().max(2000).optional(),
  partsUsed: z.array(z.object({ productId: z.string().cuid(), quantity: z.number().positive() })).default([]),
  checklist: z.record(z.boolean()).default({}),
  signatureUrl: z.string().url().optional(),
});

export const createProductSchema = z.object({
  sku: z.string().min(2),
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  active: z.boolean().default(true),
});
