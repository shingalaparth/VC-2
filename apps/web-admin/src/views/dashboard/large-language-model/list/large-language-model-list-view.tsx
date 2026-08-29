import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useLargeLanguageModelListView } from './use-large-language-model-list-view';

export const LargeLanguageModelListView = () => {
  const {
    largeLanguageModelList,
    closeConfirmForDeletion,
    deleteConfirmationModal,
    handleDelete,
    handleNavigateToEditPage,
    openConfirmForDeletion,
  } = useLargeLanguageModelListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'provider',
      label: () => 'provider',
    },
    {
      key: 'model',
      label: () => 'model',
      render: ({ record }: any) => record.parameters.model,
    },
    {
      key: 'maxTokens',
      label: () => 'max tokens',
      hideOnMobile: true,
      render: ({ record }: any) => record.parameters.maxTokens,
    },
    {
      key: 'temperature',
      label: () => 'temperature',
      hideOnMobile: true,
      render: ({ record }: any) => record.parameters.temperature,
    },
    {
      key: 'presence_penalty',
      label: () => 'presence penalty',
      hideOnMobile: true,
      render: ({ record }: any) => record.parameters.presencePenalty,
    },
    {
      key: 'frequency_penalty',
      label: () => 'frequency penalty',
      hideOnMobile: true,
      render: ({ record }: any) => record.parameters.frequencyPenalty,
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
        title={<Term>llm</Term>}
        subtitle={
          <Term>Browse language model configs and edit or delete when parameters change.</Term>
        }
        info={
          <Term>
            Each row is an LLM provider setup with model parameters. Agents reference these entries
            for conversation logic.
          </Term>
        }
      >
        <MuiTable
          data={largeLanguageModelList as any[]}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>are you sure you want to delete this LLM?</Term>
      </ConfirmModal>
    </>
  );
};
