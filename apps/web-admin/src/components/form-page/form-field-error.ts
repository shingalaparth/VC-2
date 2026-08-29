import type { FormikErrors, FormikTouched } from 'formik';

/** Show a Formik field error after touch or submit. */
export function getFormFieldError<T extends Record<string, unknown>>(
  field: keyof T & string,
  touched: FormikTouched<T>,
  errors: FormikErrors<T>,
  submitCount: number
): string | undefined {
  const error = errors[field];

  if (!error || typeof error !== 'string') {
    return undefined;
  }

  if (touched[field] || submitCount > 0) {
    return error;
  }

  return undefined;
}

export function hasFormFieldError<T extends Record<string, unknown>>(
  field: keyof T & string,
  touched: FormikTouched<T>,
  errors: FormikErrors<T>,
  submitCount: number
): boolean {
  return getFormFieldError(field, touched, errors, submitCount) !== undefined;
}

type FormFieldErrorForm<T extends Record<string, unknown>> = {
  touched: FormikTouched<T>;
  errors: FormikErrors<T>;
  submitCount: number;
};

/** Bound helpers for a Formik form instance. */
export function createFormFieldErrorHelpers<T extends Record<string, unknown>>(
  form: FormFieldErrorForm<T>
) {
  const fieldError = (field: keyof T & string) =>
    getFormFieldError(field, form.touched, form.errors, form.submitCount);

  const fieldHasError = (field: keyof T & string) =>
    hasFormFieldError(field, form.touched, form.errors, form.submitCount);

  return { fieldError, fieldHasError };
}
