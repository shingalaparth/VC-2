import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { CampaignModel } from 'src/models';
import { useDeleteCampaign, useGetAllAgentsQuery, useGetCampaignsQuery } from 'src/queries';
import { paths } from 'src/routes/paths';
import type { CampaignStatus } from '../shared/campaign-types';

export type CampaignRow = Omit<CampaignModel, 'status'> & {
  agentName: string;
  status: CampaignStatus;
};

export type CampaignSortOrder = 'asc' | 'desc';

export const useCampaignsListView = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<CampaignSortOrder>('desc');
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState({ open: false, id: '' });

  const handleSort = (columnKey: string) => {
    const shownOrder: CampaignSortOrder = sortBy === columnKey ? sortOrder : 'asc';
    setSortOrder(shownOrder === 'asc' ? 'desc' : 'asc');
    setSortBy(columnKey);
    setPage(1);
  };

  const queryParams = useMemo(
    () => ({ page, limit, sortBy, sortOrder: sortOrder.toUpperCase() }),
    [page, limit, sortBy, sortOrder]
  );
  const { data, isFetching, refetch } = useGetCampaignsQuery(queryParams);
  const { data: agents = [] } = useGetAllAgentsQuery();
  const { mutateAsync: deleteCampaign, isPending: isDeleting } = useDeleteCampaign();

  const openConfirmForDeletion = (id: string) => setDeleteConfirmationModal({ open: true, id });
  const closeConfirmForDeletion = () => setDeleteConfirmationModal({ open: false, id: '' });

  const handleDelete = async () => {
    if (!deleteConfirmationModal.id) {
      return;
    }

    await deleteCampaign(deleteConfirmationModal.id);
    closeConfirmForDeletion();
  };

  const handleView = (id: string) => navigate(paths.dashboard.campaign.details(id));

  const agentNameById = useMemo(() => {
    const map = new Map<string, string>();
    agents.forEach((agent) => map.set(agent.id, agent.agentName));

    return map;
  }, [agents]);

  const campaigns = useMemo<CampaignRow[]>(
    () =>
      (data?.items ?? []).map((campaign) => ({
        ...campaign,
        agentName: agentNameById.get(campaign.agentId) ?? '—',
        status: (campaign.status || '').toLowerCase() as CampaignStatus,
      })),
    [data, agentNameById]
  );

  return {
    campaigns,
    total: data?.total ?? 0,
    page,
    limit,
    setPage,
    setLimit,
    sortBy,
    sortOrder,
    handleSort,
    isFetching,
    refetch,
    deleteConfirmationModal,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleDelete,
    isDeleting,
    handleView,
  };
};
