import { useToast } from '@repo/ui';
import { useEffect, useMemo, useState } from 'react';
import type { RecordingModel } from 'src/models';
import { useDeleteRecordingMutation, useGetRecordingsQuery } from 'src/queries';
import { RecordingService } from 'src/services';

export const useRecordingsListView = () => {
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('lastModified');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const queryParams = useMemo(
    () => ({
      page,
      limit,
      q: debouncedSearch.trim(),
      dateFrom,
      dateTo,
      sortBy,
      sortOrder,
    }),
    [dateFrom, dateTo, debouncedSearch, limit, page, sortBy, sortOrder]
  );
  const { data, isFetching, refetch } = useGetRecordingsQuery(queryParams);
  const { mutateAsync: deleteRecording } = useDeleteRecordingMutation();
  const [activeRecording, setActiveRecording] = useState<RecordingModel | undefined>();
  const [audioUrl, setAudioUrl] = useState('');
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState<{
    open: boolean;
    recording?: RecordingModel;
  }>({ open: false });
  const [loadingRecordingName, setLoadingRecordingName] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const play = async (recording: RecordingModel) => {
    try {
      setLoadingRecordingName(recording.name);
      const objectUrl = await RecordingService.getObjectUrl(recording.name);

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      setAudioUrl(objectUrl);
      setActiveRecording(recording);
    } catch (reason) {
      addToast({ message: reason.message, variant: 'error' });
    } finally {
      setLoadingRecordingName('');
    }
  };

  const download = async (recording: RecordingModel) => {
    try {
      setLoadingRecordingName(recording.name);
      await RecordingService.download(recording.name, recording.fileName);
    } catch (reason) {
      addToast({ message: reason.message, variant: 'error' });
    } finally {
      setLoadingRecordingName('');
    }
  };

  const openConfirmForDeletion = (recording: RecordingModel) => {
    setDeleteConfirmationModal({ open: true, recording });
  };

  const closeConfirmForDeletion = () => {
    setDeleteConfirmationModal({ open: false });
  };

  const handleDelete = async () => {
    const recording = deleteConfirmationModal.recording;

    if (!recording) {
      return;
    }

    try {
      setLoadingRecordingName(recording.name);
      await deleteRecording(recording.name);

      if (activeRecording?.name === recording.name) {
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }

        setAudioUrl('');
        setActiveRecording(undefined);
      }

      closeConfirmForDeletion();
      await refetch();
    } catch {
      return;
    } finally {
      setLoadingRecordingName('');
    }
  };

  return {
    activeRecording,
    audioUrl,
    closeConfirmForDeletion,
    dateFrom,
    dateTo,
    deleteConfirmationModal,
    download,
    handleDelete,
    isFetching,
    limit,
    loadingRecordingName,
    openConfirmForDeletion,
    page,
    recordings: data?.items || [],
    refetch,
    search,
    setDateFrom,
    setDateTo,
    setLimit,
    setPage,
    setSearch,
    setSortBy,
    setSortOrder,
    sortBy,
    sortOrder,
    total: data?.total || 0,
    play,
  };
};
