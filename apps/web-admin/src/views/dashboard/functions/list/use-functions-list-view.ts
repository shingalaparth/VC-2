import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeleteFunctionMutation, useGetAllFunctionsQuery } from 'src/queries/function-query';
import { paths } from 'src/routes';

export const useFunctionsListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });
  const { data: functions, refetch } = useGetAllFunctionsQuery();
  const { mutateAsync } = useDeleteFunctionMutation();

  const handleDelete = async () => {
    await mutateAsync(deleteConfirmationModal.id);
    await refetch();

    closeConfirmForDeletion();
  };

  const handleEdit = async (id: string | number) => {
    navigate(paths.dashboard.functions.edit(id.toString()));
  };

  const openConfirmForDeletion = (id: string) => {
    setDeleteConfirmationModal({ open: true, id });
  };

  const closeConfirmForDeletion = () => {
    setDeleteConfirmationModal({ open: false, id: '' });
  };

  return {
    functions,
    handleDelete,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleEdit,
    deleteConfirmationModal,
  };
};
