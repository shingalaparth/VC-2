import type { ReactOnlyChildrenProps } from '@ui/types';
import type { useFormik } from 'formik';

type FormikFormProps = ReactOnlyChildrenProps & { formik: ReturnType<typeof useFormik> };

export const FormikForm = ({ children, formik }: FormikFormProps) => {
  return <form onSubmit={formik.handleSubmit}>{children}</form>;
};
