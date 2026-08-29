import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useDirectInwardDialingListView } from './use-text-to-speech-list-view';

export const DirectInwardDialingListView = () => {
  const {
    directInwardDialing,
    handleDelete,
    closeConfirmForDeletion,
    deleteConfirmationModal,
    handleNavigateToEditPage,
    openConfirmForDeletion,
  } = useDirectInwardDialingListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'didNumber',
      label: () => 'Number',
    },
    {
      key: 'audioSocket',
      hideOnMobile: true,
      label: () => 'Socket',
    },
    {
      key: 'didType',
      hideOnMobile: true,
      label: () => 'type',
    },
    {
      key: 'isBound',
      label: () => 'Is Bound to Agent',
      render: ({ record }: any) => record.isBound.toString(),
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
                  divider: true,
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
        title={<Term>did</Term>}
        subtitle={
          <Term>Browse phone lines (DIDs) and edit or remove entries when setup changes.</Term>
        }
        info={
          <Term>
            Each row is a direct inward dialing number. Bound lines are linked to an agent; use
            actions to edit or delete.
          </Term>
        }
      >
        <MuiTable
          data={directInwardDialing as any[]}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={() => closeConfirmForDeletion()}
        handleConfirm={() => handleDelete(deleteConfirmationModal.id)}
      >
        are you sure you want to remove this DID ?
      </ConfirmModal>
    </>
  );
};
