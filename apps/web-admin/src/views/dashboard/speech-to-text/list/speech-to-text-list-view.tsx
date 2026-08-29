import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useSpeechToTextListView } from './use-speech-to-text-list-view';

export const SpeechToTextListView = () => {
  const {
    speechToTextList,
    closeConfirmForDeletion,
    deleteConfirmationModal,
    handleDelete,
    handleNavigateToEditPage,
    openConfirmForDeletion,
  } = useSpeechToTextListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'provider',
      label: () => 'provider',
    },
    {
      key: 'model',
      label: () => 'model',
    },
    {
      key: 'slug',
      hideOnMobile: true,
      label: () => 'slug',
    },
    {
      key: 'encoding',
      label: () => 'encoding',
      hideOnMobile: true,
      render: ({ record }: any) => record.encoding,
    },
    {
      key: 'language',
      hideOnMobile: true,
      label: () => 'language',
    },
    {
      key: 'actions',
      label: () => 'actions',
      headAlign: 'right',
      cellAlign: 'right',
      sortable: false,
      render: ({ record }: any) => {
        return (
          <Box sx={listPageTableActionsSx}>
            <MuiTableGroupActions
              record={record}
              options={[
                {
                  key: 'edit',
                  label: () => 'edit',
                  handler: () => {
                    handleNavigateToEditPage(record.id);
                  },
                },
                {
                  key: 'delete',
                  label: () => 'delete',
                  sx: { color: (theme: any) => theme.palette.error.main },
                  handler: () => {
                    openConfirmForDeletion(record.id);
                  },
                },
              ]}
            />
          </Box>
        );
      },
    },
  ];

  return (
    <>
      <FormPageListLayout
        title={<Term>stt</Term>}
        subtitle={
          <Term>Browse speech-to-text providers and edit or delete when setup changes.</Term>
        }
        info={
          <Term>Each row is an STT configuration used by agents to transcribe caller audio.</Term>
        }
      >
        <MuiTable
          data={speechToTextList as any[]}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>are you sure you want to delete this STT?</Term>
      </ConfirmModal>
    </>
  );
};
