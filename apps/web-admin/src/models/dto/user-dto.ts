import { AdminCreateUserSchema } from 'src/models/admin-create-user-model';
import { UserSchema } from 'src/models/user-model';
import type { z } from 'zod';

export const CreateUserSchema = AdminCreateUserSchema;
export type CreateUserDto = z.infer<typeof CreateUserSchema>;

export const EditUserSchema = UserSchema;
export type EditUserDto = z.infer<typeof EditUserSchema>;
