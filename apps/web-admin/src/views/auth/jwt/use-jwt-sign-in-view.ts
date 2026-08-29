import { useWrappedFormik } from '@repo/ui';
import { useBoolean } from 'src/hooks/use-boolean';
import type { SignInDto } from 'src/models';
import { SignInSchema } from 'src/models';
import { useSignInUserMutation } from 'src/queries';

export const useJwtSignInView = () => {
  const { value: isPasswordVisible, onToggle: changePasswordVisibility } = useBoolean();
  const { mutateAsync: signIn } = useSignInUserMutation();
  const { formik: signInForm } = useWrappedFormik<SignInDto>({
    schema: SignInSchema,
    initialValues: {
      username: '',
      password: '',
    },
    onSubmit: async () => {
      await signIn(signInForm.values);
    },
  });

  return { signInForm, isPasswordVisible, changePasswordVisibility };
};
