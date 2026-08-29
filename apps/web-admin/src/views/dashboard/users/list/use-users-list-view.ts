import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserSchema } from 'src/models';
import { useDeleteUserMutation, useGetUsersByFilterQuery } from 'src/queries/user-query';
import { paths } from 'src/routes';

export const useUsersListView = () => {
  const navigate = useNavigate();
  const roles = Object.values(UserSchema.shape.role.enum);
  const [selectedRole, setSelectedRole] = useState(roles[0]);
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });
  const { data, refetch } = useGetUsersByFilterQuery({
    role: selectedRole || 'user',
    name: '',
    page: 1,
    limit: 500,
  });
  const { mutateAsync } = useDeleteUserMutation();

  const handleDelete = async () => {
    await mutateAsync(deleteConfirmationModal.id);
    await refetch();

    closeConfirmForDeletion();
  };

  const handleEdit = async (id: string | number) => {
    navigate(paths.dashboard.user.edit(id.toString()));
  };

  const openConfirmForDeletion = (id: string) => {
    setDeleteConfirmationModal({ open: true, id });
  };

  const closeConfirmForDeletion = () => {
    setDeleteConfirmationModal({ open: false, id: '' });
  };

  return {
    users: data?.users,
    roles,
    selectedRole,
    setSelectedRole,
    handleDelete,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleEdit,
    deleteConfirmationModal,
  };
};
