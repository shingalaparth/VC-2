import { useWrappedFormik } from '@repo/ui';
import { useNavigate } from 'react-router-dom';
import type { CreateUserDto } from 'src/models';
import { CreateUserSchema } from 'src/models';
import { useCreateUserMutation } from 'src/queries/user-query';
import { paths } from 'src/routes';

import { DEFAULT_USER_PERMISSIONS } from 'src/utils/role-permissions';

export const useUserCreateView = () => {
  const navigate = useNavigate();
  const { mutateAsync: create } = useCreateUserMutation();

  const { formik: createUserForm } = useWrappedFormik<CreateUserDto>({
    schema: CreateUserSchema,
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: 'user' as CreateUserDto['role'],
      permissions: [...DEFAULT_USER_PERMISSIONS],
    },
    onSubmit: async () => {
      try {
        const { email, firstName, lastName, role, password, permissions } = createUserForm.values;
        await create({
          email,
          firstName,
          lastName,
          role,
          password,
          permissions: role === 'user' ? permissions ?? [] : [],
        });

        navigate(paths.dashboard.user.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return {
    createUserForm,
  };
};
