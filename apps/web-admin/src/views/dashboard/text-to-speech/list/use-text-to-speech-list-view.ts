import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeleteTextToSpeechMutation, useGetAllTextToSpeechQuery } from 'src/queries';
import { paths } from 'src/routes';

export const useTextToSpeechListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });
  const { data: textToSpeechList, refetch } = useGetAllTextToSpeechQuery();
  const { mutate: deleteTextToSpeech, isSuccess: isDeletionSuccess } =
    useDeleteTextToSpeechMutation();

  const handleDelete = () => {
    deleteTextToSpeech(deleteConfirmationModal.id);
  };

  const handleNavigateToEditPage = (id: string) => {
    navigate(paths.dashboard.tts.edit(id));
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
    textToSpeechList,
    handleDelete,
    handleNavigateToEditPage,
    deleteConfirmationModal,
    openConfirmForDeletion,
    closeConfirmForDeletion,
  };
};
