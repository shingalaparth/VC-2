import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Box, Chip, Tab } from '@mui/material';
import {
  FormPage,
  FormPageHeading,
  FormPageSurface,
  FormPageSurfaceHeader,
  formPageFormBodySx,
  formPageTabsBarSx,
  formPageTabsSx,
} from 'src/components/form-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import type {
  MuiTableColumnsSchema,
  MuiTableGroupActionsSchema,
} from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx, listPageTableShellEmbeddedSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useRolePermissions } from 'src/hooks/use-role-permissions';
import { useUsersListView } from './use-users-list-view';

export const UsersListView = () => {
  const { canDeleteAgentOrUser } = useRolePermissions();
  const {
    users = [],
    roles,
    selectedRole,
    setSelectedRole,
    closeConfirmForDeletion,
    handleDelete,
    handleEdit,
    openConfirmForDeletion,
    deleteConfirmationModal,
  } = useUsersListView();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'firstName',
      label: () => 'name',
      render: ({ record }: any) =>
        [record.firstName, record.lastName].filter(Boolean).join(' ') || record.firstName || '—',
    },
    {
      key: 'email',
      hideOnMobile: true,
      label: () => 'email',
    },
    {
      key: 'isEmailVerified',
      label: () => 'is email verified',
      render: ({ record }: any) =>
        record.isEmailVerified ? (
          <Chip
            label='Yes'
            color='success'
            size='small'
          />
        ) : (
          <Chip
            label='No'
            color='error'
            size='small'
          />
        ),
    },
    {
      key: 'createdAt',
      label: () => 'joined at',
      renderType: 'date-time-2l',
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
    <FormPage>
      <FormPageHeading
        title={<Term>users</Term>}
        subtitle={<Term>Browse accounts by role and edit or remove users when needed.</Term>}
      />

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>are you sure you want to delete this user?</Term>
      </ConfirmModal>

      <FormPageSurface flush>
        <FormPageSurfaceHeader>
          <Term>
            Switch tabs to filter by role. Each row is a user account; use actions to edit or
            delete.
          </Term>
        </FormPageSurfaceHeader>

        <TabContext value={selectedRole ?? roles[0] ?? ''}>
          <Box sx={{ ...formPageFormBodySx, pt: 0, pb: 0 }}>
            <Box sx={formPageTabsBarSx}>
              <TabList
                variant='standard'
                scrollButtons={false}
                onChange={(_, newValue) => setSelectedRole(newValue)}
                sx={formPageTabsSx}
                aria-label='user roles'
              >
                {roles.map((role) => (
                  <Tab
                    key={role}
                    label={<Term transform='capitalize'>{role}</Term>}
                    value={role}
                  />
                ))}
              </TabList>
            </Box>
          </Box>

          {roles.map((role) => (
            <TabPanel
              key={role}
              value={role}
              sx={{ p: 0, m: 0 }}
            >
              <Box sx={listPageTableShellEmbeddedSx}>
                <MuiTable
                  data={users}
                  columns={tableColumn}
                />
              </Box>
            </TabPanel>
          ))}
        </TabContext>
      </FormPageSurface>
    </FormPage>
  );
};
