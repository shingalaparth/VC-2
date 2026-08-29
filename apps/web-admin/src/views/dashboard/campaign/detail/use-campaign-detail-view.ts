import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  useDeleteCampaign,
  useGetAgentByIdQuery,
  useGetCampaignByIdQuery,
  useGetCampaignContactsQuery,
  usePauseCampaign,
  useResumeCampaign,
} from 'src/queries';
import { paths } from 'src/routes/paths';
import type { CampaignStatus } from '../shared/campaign-types';

// The dial statuses a contact can hold (UPPERCASE, matching the API/DB enum).
export const CONTACT_STATUSES = [
  'PENDING',
  'DIALING',
  'ANSWERED',
  'COMPLETED',
  'VOICEMAIL',
  'NO_ANSWER',
  'FAILED',
] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];
export type ContactStatusFilter = ContactStatus;

export const useCampaignDetailView = () => {
  const { campaignId = '' } = useParams();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [statusFilter, setStatusFilter] = useState<ContactStatusFilter>(CONTACT_STATUSES[0]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState(false);

  // Debounce the phone-number search so we don't refetch on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: campaign,
    isLoading: isCampaignLoading,
    isError: isCampaignError,
  } = useGetCampaignByIdQuery(campaignId);

  const { data: agent } = useGetAgentByIdQuery(campaign?.agentId ?? '');

  const contactParams = useMemo(
    () => ({
      page,
      limit,
      status: statusFilter,
      ...(search ? { search } : {}),
    }),
    [page, limit, statusFilter, search]
  );

  const { data: contactsData, isFetching: isContactsFetching } = useGetCampaignContactsQuery(
    campaignId,
    contactParams
  );

  const { mutateAsync: pauseCampaign, isPending: isPausing } = usePauseCampaign();
  const { mutateAsync: resumeCampaign, isPending: isResuming } = useResumeCampaign();
  const { mutateAsync: deleteCampaign, isPending: isDeleting } = useDeleteCampaign();

  const handleStatusFilter = (next: ContactStatusFilter) => {
    setStatusFilter(next);
    setPage(1);
  };

  const openConfirmForDeletion = () => setDeleteConfirmationModal(true);
  const closeConfirmForDeletion = () => setDeleteConfirmationModal(false);

  const handlePause = () => pauseCampaign(campaignId);
  const handleResume = () => resumeCampaign(campaignId);

  const handleDelete = async () => {
    await deleteCampaign(campaignId);
    closeConfirmForDeletion();
    navigate(paths.dashboard.campaign.list);
  };

  const back = () => navigate(paths.dashboard.campaign.list);

  // The API sends an UPPERCASE status; lowercase it so the shared statusColor map (lowercase keys)
  // resolves and the chip renders consistently with the list page.
  const status = (campaign?.status ?? '').toLowerCase() as CampaignStatus;
  const statusBreakdown = campaign?.statusBreakdown ?? {};
  const agentName = agent?.agentName ?? '—';

  return {
    campaignId,
    campaign,
    isCampaignLoading,
    isCampaignError,
    status,
    statusBreakdown,
    agentName,

    contacts: contactsData?.items ?? [],
    contactsTotal: contactsData?.total ?? 0,
    isContactsFetching,

    page,
    setPage,
    limit,
    setLimit,
    statusFilter,
    handleStatusFilter,
    searchInput,
    setSearchInput,

    handlePause,
    handleResume,
    isPausing,
    isResuming,

    deleteConfirmationModal,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleDelete,
    isDeleting,

    back,
  };
};
