import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useDeleteDirectInwardDialingMutation,
  useGetAllDirectInwardDialingQuery,
} from 'src/queries';
import { paths } from 'src/routes';

export const useDirectInwardDialingListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });
  const { data: directInwardDialing, refetch } = useGetAllDirectInwardDialingQuery();
  const { mutate: deleteDirectInwardDialing, isSuccess: isDeletionSuccess } =
    useDeleteDirectInwardDialingMutation();

  const handleDelete = (id: string) => {
    deleteDirectInwardDialing(id);
  };

  const handleNavigateToEditPage = (id: string) => {
    navigate(paths.dashboard.did.edit(id));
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
    directInwardDialing,
    deleteConfirmationModal,
    handleDelete,
    handleNavigateToEditPage,
    openConfirmForDeletion,
    closeConfirmForDeletion,
  };
};
