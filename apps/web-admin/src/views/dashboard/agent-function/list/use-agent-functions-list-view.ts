import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AgentFunctionModel } from 'src/models';
import {
  useDeleteAgentFunctionMutation,
  useGetAllAgentFunctionsQuery,
} from 'src/queries/agent-function-query';
import { paths } from 'src/routes';

export const useAgentFunctionsListView = () => {
  const navigate = useNavigate();
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState<{
    open: boolean;
    row: AgentFunctionModel | undefined;
  }>({ open: false, row: undefined });
  const { data: functions, refetch } = useGetAllAgentFunctionsQuery();
  const { mutateAsync } = useDeleteAgentFunctionMutation();

  const handleDelete = async () => {
    const { agentId, funcId } = deleteConfirmationModal.row as AgentFunctionModel;

    await mutateAsync({ agentId, funcId });
    await refetch();

    closeConfirmForDeletion();
  };

  const handleEdit = async (id: string | number) => {
    navigate(paths.dashboard.agentFunction.edit(id.toString()));
  };

  const openConfirmForDeletion = (agentFunction: AgentFunctionModel) => {
    setDeleteConfirmationModal({ open: true, row: agentFunction });
  };

  const closeConfirmForDeletion = () => {
    setDeleteConfirmationModal({ open: false, row: undefined });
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
