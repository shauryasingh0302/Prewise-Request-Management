import { z } from 'zod';
export const createRequestSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().min(1, 'Description is required').max(5000),
}).strict();
export const loginSchema = z.object({ email: z.email(), password: z.string().min(1) }).strict();
export const emptyActionSchema = z.object({}).strict();
export type CreateRequestInput = z.infer<typeof createRequestSchema>;
