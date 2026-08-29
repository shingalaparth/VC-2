import { Box } from '@mui/material';
import { FormPageListLayout } from 'src/components/form-page';
import { MuiModal } from 'src/components/mui-modal/mui-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import { MuiTableColumnsSchema } from 'src/components/mui-table/interface';
import { MuiTable } from 'src/components/mui-table/mui-table';
import { listPageTableActionsSx } from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { useBoolean } from 'src/hooks/use-boolean';
import { safeParseJSON, safeStringifyJSON } from 'src/utils';
import { useLogsListView } from './use-logs-list-view';

export const LogsListView = () => {
  const { logs } = useLogsListView();
  const confirmPayload = useBoolean();
  const confirmResponse = useBoolean();

  const tableColumn: MuiTableColumnsSchema = [
    {
      key: 'endpoint',
      label: () => 'endpoint',
    },
    {
      key: 'method',
      hideOnMobile: true,
      label: () => 'method',
    },
    {
      key: 'status',
      label: () => 'status',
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
                  key: 'view-payload',
                  label: () => 'view payload',
                  handler: () => {
                    confirmPayload.setBag({ payload: record.payload });
                    confirmPayload.onTrue();
                  },
                },
                {
                  key: 'view-response',
                  label: () => 'view response',
                  handler: () => {
                    confirmResponse.setBag({ response: record.response });
                    confirmResponse.onTrue();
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
        title={<Term>Logs</Term>}
        subtitle={<Term>Review API request logs for OpenAI-related service activity.</Term>}
        info={
          <Term>
            Each row is a logged request. Use actions to inspect the payload or response body.
          </Term>
        }
      >
        <MuiTable
          data={logs as any[]}
          columns={tableColumn}
        />
      </FormPageListLayout>

      <MuiModal
        open={confirmPayload.value}
        handleClose={confirmPayload.onFalse}
        title={'payload'}
      >
        {safeStringifyJSON(safeParseJSON(confirmPayload.bag.payload), undefined, 4)}
      </MuiModal>

      <MuiModal
        open={confirmResponse.value}
        handleClose={confirmResponse.onFalse}
        title={'response'}
      >
        {safeStringifyJSON(safeParseJSON(confirmResponse.bag.response), undefined, 4)}
      </MuiModal>
    </>
  );
};
