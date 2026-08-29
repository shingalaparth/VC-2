import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DirectInwardDialingModel } from 'src/models';
import {
  useCloneAgentMutation,
  useDeleteAgentMutation,
  useGetAllAgentsQuery,
  useGetAllDirectInwardDialingQuery,
} from 'src/queries';
import { paths } from 'src/routes';

export const useAgentsListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });

  const { data: dids } = useGetAllDirectInwardDialingQuery();

  const { data: agents, refetch } = useGetAllAgentsQuery();

  const { mutateAsync } = useDeleteAgentMutation();
  const { mutateAsync: cloneAgent, isPending: isCloning } = useCloneAgentMutation();

  const handleClone = async (id: string | number) => {
    await cloneAgent(id);
    await refetch();
  };

  const handleDelete = async () => {
    await mutateAsync(deleteConfirmationModal.id);
    await refetch();

    closeConfirmForDeletion();
  };

  const handleEdit = async (id: string | number) => {
    navigate(paths.dashboard.agent.edit(id.toString()));
  };

  const handleInitiateCall = (id: string | number) => {
    navigate(paths.dashboard.agent.initiateCall(id.toString()));
  };

  const openConfirmForDeletion = (id: string) => {
    setDeleteConfirmationModal({ open: true, id });
  };

  const closeConfirmForDeletion = () => {
    setDeleteConfirmationModal({ open: false, id: '' });
  };

  const didDictionary = useMemo(
    () =>
      dids?.reduce<{ [key in string]: DirectInwardDialingModel }>(
        (acc, curr) => ({
          ...acc,
          [curr.id]: { ...curr },
        }),
        {}
      ),
    [dids]
  );

  const agentWithDids = useMemo(() => {
    return agents?.map((agent) => {
      return { ...agent, didTitle: `${didDictionary?.[agent.didId]?.didNumber || '-'}` };
    });
  }, [agents, didDictionary]);

  return {
    agentWithDids,
    handleClone,
    isCloning,
    handleDelete,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleEdit,
    handleInitiateCall,
    deleteConfirmationModal,
  };
};
