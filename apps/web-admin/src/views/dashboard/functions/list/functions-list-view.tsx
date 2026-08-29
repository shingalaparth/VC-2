import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useFunctionsListView } from './use-functions-list-view';

export const FunctionsListView = () => {
  const {
    functions = [],
    closeConfirmForDeletion,
    handleDelete,
    handleEdit,
    openConfirmForDeletion,
    deleteConfirmationModal,
  } = useFunctionsListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'name',
      label: () => 'function name',
    },
    {
      key: 'description',
      label: () => 'description',
    },
    {
      key: 'slug',
      label: () => 'slug name',
    },
    {
      key: 'mapping',
      hideOnMobile: true,
      label: () => 'mapping',
      render: ({ record }: any) => ([true, 'true'].includes(record?.mapping) ? 'Yes' : 'No'),
    },
    {
      key: 'type',
      hideOnMobile: true,
      label: () => 'type',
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
                    handleEdit(record.id);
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
        title={<Term>functions</Term>}
        subtitle={
          <Term>Browse API functions and open edit or delete when you need to change setup.</Term>
        }
        info={
          <Term>
            Each row is a callable function with slug, type, and mapping. Use actions to edit or
            remove.
          </Term>
        }
      >
        <MuiTable
          data={functions}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>are you sure you want to delete this function?</Term>
      </ConfirmModal>
    </>
  );
};
