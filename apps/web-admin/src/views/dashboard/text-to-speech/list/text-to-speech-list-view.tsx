import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useTextToSpeechListView } from './use-text-to-speech-list-view';

export const TextToSpeechListView = () => {
  const {
    textToSpeechList,
    handleDelete,
    handleNavigateToEditPage,
    closeConfirmForDeletion,
    deleteConfirmationModal,
    openConfirmForDeletion,
  } = useTextToSpeechListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'provider',
      label: () => 'provider',
    },
    {
      key: 'slug',
      label: () => 'slug',
    },
    {
      key: 'sampleRate',
      hideOnMobile: true,
      label: () => 'sampleRate',
    },
    {
      key: 'encoding',
      hideOnMobile: true,
      label: () => 'encoding',
    },
    {
      key: 'speaker',
      hideOnMobile: true,
      label: () => 'speaker',
    },
    {
      key: 'actions',
      label: () => 'actions',
      headAlign: 'right',
      cellAlign: 'right',
      sortable: false,
      render: ({ record }) => {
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
                  sx: { color: (theme) => theme.palette.error.main },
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
        title={<Term>tts</Term>}
        subtitle={
          <Term>Browse text-to-speech providers and edit or delete when setup changes.</Term>
        }
        info={
          <Term>
            Each row is a TTS configuration used by agents to synthesize spoken responses.
          </Term>
        }
      >
        <MuiTable
          data={textToSpeechList as any[]}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>are you sure you want to delete this tts?</Term>
      </ConfirmModal>
    </>
  );
};
