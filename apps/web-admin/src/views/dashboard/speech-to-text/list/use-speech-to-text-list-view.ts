import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeleteSpeechToTextMutation, useGetAllSpeechToTextQuery } from 'src/queries';
import { paths } from 'src/routes';

export const useSpeechToTextListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });
  const { data: speechToTextList, refetch } = useGetAllSpeechToTextQuery();
  const { mutate: deleteSpeechToText, isSuccess: isDeletionSuccess } =
    useDeleteSpeechToTextMutation();

  const handleDelete = () => {
    deleteSpeechToText(deleteConfirmationModal.id);
  };

  const handleNavigateToEditPage = (id: string) => {
    navigate(paths.dashboard.stt.edit(id));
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
    speechToTextList,
    deleteConfirmationModal,
    handleNavigateToEditPage,
    handleDelete,
    openConfirmForDeletion,
    closeConfirmForDeletion,
  };
};
