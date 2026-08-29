import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeleteLargeLanguageModelMutation, useGetAllLargeLanguageModelQuery } from 'src/queries';
import { paths } from 'src/routes';

export const useLargeLanguageModelListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });
  const { data: largeLanguageModelList, refetch } = useGetAllLargeLanguageModelQuery();
  const { mutate: deleteLargeLanguageModel, isSuccess: isDeletionSuccess } =
    useDeleteLargeLanguageModelMutation();

  const handleDelete = () => {
    deleteLargeLanguageModel(deleteConfirmationModal.id);
  };

  const handleNavigateToEditPage = (id: string) => {
    navigate(paths.dashboard.llm.edit(id));
  };

  const openConfirmForDeletion = (id: string) => {
    setDeleteConfirmationModal({ open: true, id });
  };

  const closeConfirmForDeletion = () => {
    setDeleteConfirmationModal({ open: false, id: '' });
  };

  useEffect(() => {
    if (isDeletionSuccess) {
      refetch();
      closeConfirmForDeletion();
    }
  }, [isDeletionSuccess]);

  return {
    largeLanguageModelList,
    deleteConfirmationModal,
    handleNavigateToEditPage,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleDelete,
  };
};
