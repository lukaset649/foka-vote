import { z } from 'zod';

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'must not be empty'),
});

export type AdminLoginDto = z.infer<typeof adminLoginSchema>;
