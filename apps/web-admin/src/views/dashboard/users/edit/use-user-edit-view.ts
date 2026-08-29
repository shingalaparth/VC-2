import { useWrappedFormik } from '@repo/ui';
import { useNavigate, useParams } from 'react-router-dom';
import type { EditUserDto } from 'src/models';
import { EditUserSchema, UserSchema } from 'src/models';
import { useEditUserMutation, useGetUserByIdQuery } from 'src/queries/user-query';
import { paths } from 'src/routes';

export const useUserEditView = () => {
  const navigate = useNavigate();
  const { mutateAsync: update } = useEditUserMutation();
  const { id } = useParams();
  const { data: userData } = useGetUserByIdQuery(id || '');

  const { formik: editUserForm } = useWrappedFormik<EditUserDto>({
    enableReinitialize: true,
    schema: EditUserSchema,
    initialValues: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      firstName: (userData as any)?.firstName || '',
      email: userData?.email || '',
      role: userData?.role || UserSchema.shape.role.enum.user,
      isEmailVerified: userData?.isEmailVerified || false,
      createdAt: userData?.createdAt || 0,
      id: userData?.id || '0',
      updatedAt: userData?.updatedAt || 0,
      avatar: '',
      permissions:
        userData?.permissions ||
        (userData?.role === 'user' ? ['agents', 'campaign', 'recordings'] : []),
    },
    onSubmit: async () => {
      try {
        const { id, email, firstName, permissions } = editUserForm.values;
        await update({ id, email, firstName, permissions } as EditUserDto);

        navigate(paths.dashboard.user.list);
      } catch (reason) {
        console.error(reason);
      }
    },
  });

  return {
    editUserForm,
  };
};
