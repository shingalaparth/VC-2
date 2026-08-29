import { FunctionSchema } from 'src/models/function-model';
import type { z } from 'zod';

export const CreateFunctionSchema = FunctionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type CreateFunctionDto = z.infer<typeof CreateFunctionSchema>;

export const EditFunctionSchema = FunctionSchema;
export type EditFunctionDto = z.infer<typeof EditFunctionSchema>;
