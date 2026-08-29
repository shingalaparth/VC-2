import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useAgentFunctionsListView } from './use-agent-functions-list-view';

export const AgentFunctionsListView = () => {
  const {
    functions = [],
    closeConfirmForDeletion,
    handleDelete,
    openConfirmForDeletion,
    deleteConfirmationModal,
  } = useAgentFunctionsListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'agentName',
      label: () => 'Agent Name',
    },
    {
      key: 'functionName',
      label: () => 'Function Name',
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
                  key: 'delete',
                  label: () => 'delete',
                  sx: { color: (theme: any) => theme.palette.error.main },
                  handler: () => {
                    openConfirmForDeletion(record);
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
        title={<Term>agent functions</Term>}
        subtitle={
          <Term>View links between agents and functions, and remove mappings when needed.</Term>
        }
        info={
          <Term>
            Each row ties an agent to a function. Use delete to remove the association without
            deleting the agent or function itself.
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
        <Term>are you sure you want to delete this agent function?</Term>
      </ConfirmModal>
    </>
  );
};
