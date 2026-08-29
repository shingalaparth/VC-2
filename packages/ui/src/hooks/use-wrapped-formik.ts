import type { FormikConfig, FormikValues } from 'formik';
import { useFormik } from 'formik';
import type { ZodObject, ZodRawShape } from 'zod';
import { formikZodAdapter } from '../adapters/index';

type WrappedFormikConfig<T extends ZodRawShape> = Omit<FormikConfig<T>, 'validate'> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  schema: ZodObject<any>;
  validator?: 'zod';
};

export const useWrappedFormik = <T extends FormikValues>({
  validator = 'zod',
  schema,
  ...rest
}: WrappedFormikConfig<T>) => {
  const getValidator = () => {
    switch (validator) {
      case 'zod':
        return formikZodAdapter(schema) as () => Partial<T>;
      default:
        throw new Error(`Unsupported validator: ${validator}`);
    }
  };

  const formik = useFormik<T>({
    ...rest,
    validate: getValidator(),
  });

  return {
    formik,
    hasErrorOnSubmit: formik.isSubmitting && formik.isValidating && formik.errors,
    getFirstError: () => {
      if (!formik.errors) {
        return undefined;
      }

      const errorKey = Object.keys(formik.errors)[0];

      if (!errorKey) {
        return undefined;
      }

      return `${errorKey}: ${formik.errors[errorKey]}`;
    },
  };
};
