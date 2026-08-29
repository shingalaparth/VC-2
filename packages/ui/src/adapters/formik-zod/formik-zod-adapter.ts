import type { ParseParams, ZodObject, ZodRawShape } from 'zod';

export const formikZodAdapter =
  <T extends ZodRawShape>(schema: ZodObject<T>, params?: Partial<ParseParams>) =>
  (values: T): Partial<T> => {
    const result = schema.safeParse(values, params);

    if (result.success) {
      return {};
    }

    return result.error.issues.reduce((acc, curr) => {
      const key = curr.path.join('.');

      return {
        ...acc,
        [key]: curr.message,
      };
    }, {});
  };
