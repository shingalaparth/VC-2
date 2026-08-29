import { Box, FormControl, Grid, InputLabel, MenuItem, Select } from '@mui/material';
import {
  FormFieldMessage,
  FormPageFormActionsBar,
  FormPageSimpleFormLayout,
  FormPageSubmitButton,
  createFormFieldErrorHelpers,
  formPageBasicFieldSx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { useAgentFunctionCreateView } from './use-agent-function-create-view';

export const AgentFunctionCreateView = () => {
  const { createAgentFunctionForm, allAgents, allFunctions } = useAgentFunctionCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createAgentFunctionForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>attach agent to function</Term>}
      subtitle={<Term>Link an agent to a function so it can be invoked during calls.</Term>}
      info={
        <Term>
          Choose the agent and function to associate. Existing links appear on the agent functions
          list page.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={createAgentFunctionForm.handleSubmit}
      >
        <Grid
          item
          xs={12}
        >
          <FormPageFormActionsBar>
            <FormPageSubmitButton>
              <Term>create</Term>
            </FormPageSubmitButton>
          </FormPageFormActionsBar>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('agentId')}
          >
            <InputLabel shrink>
              <Term>agent</Term>
            </InputLabel>
            <Select
              value={createAgentFunctionForm.values.agentId?.toString() ?? ''}
              onChange={createAgentFunctionForm.handleChange}
              onBlur={createAgentFunctionForm.handleBlur}
              label={<Term>agent</Term>}
              name='agentId'
              displayEmpty
            >
              <MenuItem
                disabled
                value=''
              >
                <Box
                  component='span'
                  className='form-select-placeholder'
                >
                  <Term>select agent</Term>
                </Box>
              </MenuItem>
              {allAgents?.map((agent) => (
                <MenuItem
                  value={agent.id}
                  key={agent.id}
                >
                  {agent.agentName}
                </MenuItem>
              ))}
            </Select>
            <FormFieldMessage message={fieldError('agentId')} />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('funcId')}
          >
            <InputLabel shrink>
              <Term>function</Term>
            </InputLabel>
            <Select
              value={createAgentFunctionForm.values.funcId?.toString() ?? ''}
              onChange={createAgentFunctionForm.handleChange}
              onBlur={createAgentFunctionForm.handleBlur}
              label={<Term>function</Term>}
              name='funcId'
              displayEmpty
            >
              <MenuItem
                disabled
                value=''
              >
                <Box
                  component='span'
                  className='form-select-placeholder'
                >
                  <Term>select function</Term>
                </Box>
              </MenuItem>
              {allFunctions?.map((functionItem) => (
                <MenuItem
                  value={functionItem.id}
                  key={functionItem.id}
                >
                  {functionItem.name}
                </MenuItem>
              ))}
            </Select>
            <FormFieldMessage message={fieldError('funcId')} />
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
