import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type {
  MuiTableColumnsSchema,
  MuiTableGroupActionsSchema,
} from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useRolePermissions } from 'src/hooks/use-role-permissions';
import { useAgentsListView } from 'src/views/dashboard/agents/list/use-agents-list-view';

export const AgentsListView = () => {
  const { canDeleteAgentOrUser } = useRolePermissions();
  const {
    agentWithDids = [],
    closeConfirmForDeletion,
    handleDelete,
    handleEdit,
    handleClone,
    openConfirmForDeletion,
    deleteConfirmationModal,
    handleInitiateCall,
  } = useAgentsListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'agentName',
      label: () => 'agent name',
    },
    {
      key: 'didTitle',
      hideOnMobile: true,
      label: () => 'phone',
    },
    {
      key: 'agentType',
      hideOnMobile: true,
      label: () => 'type',
    },
    {
      key: 'status_agent',
      label: () => 'status',
      render: ({ record }: any) => record.status.toString(),
    },
    {
      key: 'actions',
      label: () => 'actions',
      headAlign: 'right',
      cellAlign: 'right',
      sortable: false,
      render: ({ record }: any) => {
        const actions: MuiTableGroupActionsSchema = [
          {
            key: 'call',
            label: () => 'initiate call',
            handler: () => {
              handleInitiateCall(record.id);
            },
          },
          {
            key: 'clone',
            label: () => 'clone',
            handler: () => {
              handleClone(record.id);
            },
          },
          {
            key: 'edit',
            label: () => 'edit',
            handler: () => {
              handleEdit(record.id);
            },
          },
        ];

        if (canDeleteAgentOrUser) {
          actions.push({
            key: 'delete',
            label: () => 'delete',
            sx: { color: (theme: any) => theme.palette.error.main },
            handler: () => {
              openConfirmForDeletion(record.id);
            },
          });
        }

        return (
          <Box sx={listPageTableActionsSx}>
            <MuiTableGroupActions
              record={record}
              options={actions}
            />
          </Box>
        );
      },
    },
  ];

  return (
    <>
      <FormPageListLayout
        title={<Term>agents</Term>}
        subtitle={
          <Term>
            Browse agents, place calls, and open edit or delete when you need to change setup.
          </Term>
        }
        info={
          <Term>
            Each row is a voice agent linked to a phone line and models. Use actions to call, edit,
            or remove without leaving this page.
          </Term>
        }
      >
        <MuiTable
          data={agentWithDids}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>are you sure you want to delete this agent?</Term>
      </ConfirmModal>
    </>
  );
};
