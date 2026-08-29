import { z } from 'zod';

export const AuthSchema = z.object({
  username: z.string().email(),
  password: z.string().min(8, 'password should have length of 8 at least'),
});

export type AuthModel = z.infer<typeof AuthSchema>;
