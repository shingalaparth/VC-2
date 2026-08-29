import { useState } from 'react';

import { TabContext, TabList, TabPanel } from '@mui/lab';
import {
  Box,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  TextField,
} from '@mui/material';
import {
  FormPage,
  FormPageHeading,
  FormPageSurface,
  FormFieldHelper,
  FormFieldMessage,
  FormPageSurfaceHeader,
  FormPageSubmitButton,
  createFormFieldErrorHelpers,
  formPageBasicFieldSx,
  formPageContextFieldSx,
  formPageFieldMessageSx,
  formPageFormBodySx,
  formPageTabPanelSx,
  formPageTabsBarButtonSx,
  formPageTabsBarSx,
  formPageTabsSx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useAgentEditView } from './use-agent-edit-view';

type AgentEditTab = 'basic' | 'context';

export const AgentEditView = () => {
  const [activeTab, setActiveTab] = useState<AgentEditTab>('basic');

  const {
    editAgentForm,
    selectableDirectInwardDialingItems,
    allLargeLanguageModelItems,
    allSpeechToTextItems,
    allTextToSpeechItems,
  } = useAgentEditView();

  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editAgentForm);

  return (
    <FormPage>
      <FormPageHeading
        title={<Term transform='capitalize'>edit agent</Term>}
        subtitle={
          <Term>Update identity, phone line, models, and the context that guides replies.</Term>
        }
      />

      <FormPageSurface flush>
        <FormPageSurfaceHeader>
          <Term>
            Update basic voice settings on the first tab, then refine the system prompt on the
            Context tab.
          </Term>
        </FormPageSurfaceHeader>

        <Box
          component='form'
          onSubmit={editAgentForm.handleSubmit}
          sx={{ ...formPageFormBodySx, pt: 0 }}
        >
          <TabContext value={activeTab}>
            <Box sx={formPageTabsBarSx}>
              <TabList
                variant='standard'
                scrollButtons={false}
                onChange={(_, value: AgentEditTab) => setActiveTab(value)}
                sx={formPageTabsSx}
              >
                <Tab
                  label={<Term transform='capitalize'>basic voice info</Term>}
                  value='basic'
                />
                <Tab
                  label={<Term transform='capitalize'>system prompt and context</Term>}
                  value='context'
                />
              </TabList>
              <FormPageSubmitButton sx={formPageTabsBarButtonSx}>
                <Term>update</Term>
              </FormPageSubmitButton>
            </Box>

            <TabPanel
              value='basic'
              sx={formPageTabPanelSx}
            >
              <Grid
                container
                spacing={4}
              >
                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <FormControl fullWidth>
                    <TextField
                      name='id'
                      label={<Term>id</Term>}
                      disabled
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={editAgentForm.values.id}
                    />
                  </FormControl>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <FormControl fullWidth>
                    <TextField
                      name='createdAt'
                      label={<Term>created at</Term>}
                      disabled
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={dateTimeHelper().format(editAgentForm.values.createdAt)}
                    />
                  </FormControl>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <FormControl fullWidth>
                    <TextField
                      name='agentName'
                      label={<Term>agent name</Term>}
                      placeholder='e.g. sales assistant'
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={editAgentForm.values.agentName}
                      onChange={editAgentForm.handleChange}
                      onBlur={editAgentForm.handleBlur}
                      error={fieldHasError('agentName')}
                      helperText={
                        fieldError('agentName') ? (
                          <FormFieldHelper message={fieldError('agentName')!} />
                        ) : undefined
                      }
                      FormHelperTextProps={{
                        component: 'div',
                        sx: formPageFieldMessageSx,
                      }}
                    />
                  </FormControl>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <FormControl fullWidth>
                    <TextField
                      name='agentType'
                      label={<Term>agent type</Term>}
                      placeholder='e.g. outbound'
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={editAgentForm.values.agentType}
                      onChange={editAgentForm.handleChange}
                      onBlur={editAgentForm.handleBlur}
                      error={fieldHasError('agentType')}
                      helperText={
                        fieldError('agentType') ? (
                          <FormFieldHelper message={fieldError('agentType')!} />
                        ) : undefined
                      }
                      FormHelperTextProps={{
                        component: 'div',
                        sx: formPageFieldMessageSx,
                      }}
                    />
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
                    error={fieldHasError('didId')}
                  >
                    <InputLabel
                      id='agent-did-label'
                      shrink
                    >
                      <Term transform='uppercase'>did</Term>
                    </InputLabel>
                    <Select
                      labelId='agent-did-label'
                      onChange={editAgentForm.handleChange}
                      onBlur={editAgentForm.handleBlur}
                      error={fieldHasError('didId')}
                      name='didId'
                      value={editAgentForm.values.didId}
                      displayEmpty
                      label={<Term transform='uppercase'>did</Term>}
                    >
                      <MenuItem
                        disabled
                        value=''
                      >
                        <Box
                          component='span'
                          className='form-select-placeholder'
                        >
                          <Term>select phone line</Term>
                        </Box>
                      </MenuItem>
                      {selectableDirectInwardDialingItems?.map((allDirectInwardDialingItem) => {
                        return (
                          <MenuItem
                            value={allDirectInwardDialingItem.id?.toString()}
                            key={allDirectInwardDialingItem.id}
                          >
                            {allDirectInwardDialingItem.didNumber} (
                            {allDirectInwardDialingItem.audioSocket})
                          </MenuItem>
                        );
                      })}
                    </Select>
                    <FormFieldMessage message={fieldError('didId')} />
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
                    error={fieldHasError('sttId')}
                  >
                    <InputLabel
                      id='agent-stt-label'
                      shrink
                    >
                      <Term transform='uppercase'>stt</Term>
                    </InputLabel>
                    <Select
                      labelId='agent-stt-label'
                      onChange={editAgentForm.handleChange}
                      onBlur={editAgentForm.handleBlur}
                      error={fieldHasError('sttId')}
                      name='sttId'
                      value={editAgentForm.values.sttId}
                      displayEmpty
                      label={<Term transform='uppercase'>stt</Term>}
                    >
                      <MenuItem
                        disabled
                        value=''
                      >
                        <Box
                          component='span'
                          className='form-select-placeholder'
                        >
                          <Term>select speech-to-text</Term>
                        </Box>
                      </MenuItem>
                      {allSpeechToTextItems?.map((speechToTextItem) => {
                        return (
                          <MenuItem
                            value={speechToTextItem.id?.toString()}
                            key={speechToTextItem.id}
                          >
                            {speechToTextItem.provider} ({speechToTextItem.model}, Lang:{' '}
                            {speechToTextItem.language})
                          </MenuItem>
                        );
                      })}
                    </Select>
                    <FormFieldMessage message={fieldError('sttId')} />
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
                    error={fieldHasError('ttsId')}
                  >
                    <InputLabel
                      id='agent-tts-label'
                      shrink
                    >
                      <Term transform='uppercase'>tts</Term>
                    </InputLabel>
                    <Select
                      labelId='agent-tts-label'
                      onChange={editAgentForm.handleChange}
                      onBlur={editAgentForm.handleBlur}
                      error={fieldHasError('ttsId')}
                      name='ttsId'
                      value={editAgentForm.values.ttsId}
                      displayEmpty
                      label={<Term transform='uppercase'>tts</Term>}
                    >
                      <MenuItem
                        disabled
                        value=''
                      >
                        <Box
                          component='span'
                          className='form-select-placeholder'
                        >
                          <Term>select text-to-speech</Term>
                        </Box>
                      </MenuItem>
                      {allTextToSpeechItems?.map((allTextToSpeechItem) => {
                        return (
                          <MenuItem
                            value={allTextToSpeechItem.id?.toString()}
                            key={allTextToSpeechItem.id}
                          >
                            {allTextToSpeechItem.provider} ({allTextToSpeechItem.slug},{' '}
                            {allTextToSpeechItem.speaker}, Lang: {allTextToSpeechItem.language})
                          </MenuItem>
                        );
                      })}
                    </Select>
                    <FormFieldMessage message={fieldError('ttsId')} />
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
                    error={fieldHasError('llmId')}
                  >
                    <InputLabel
                      id='agent-llm-label'
                      shrink
                    >
                      <Term transform='uppercase'>llm</Term>
                    </InputLabel>
                    <Select
                      labelId='agent-llm-label'
                      onChange={editAgentForm.handleChange}
                      onBlur={editAgentForm.handleBlur}
                      error={fieldHasError('llmId')}
                      name='llmId'
                      value={editAgentForm.values.llmId}
                      displayEmpty
                      label={<Term transform='uppercase'>llm</Term>}
                    >
                      <MenuItem
                        disabled
                        value=''
                      >
                        <Box
                          component='span'
                          className='form-select-placeholder'
                        >
                          <Term>select language model</Term>
                        </Box>
                      </MenuItem>
                      {allLargeLanguageModelItems?.map((allLargeLanguageModelItem) => {
                        return (
                          <MenuItem
                            value={allLargeLanguageModelItem.id?.toString()}
                            key={allLargeLanguageModelItem.id}
                          >
                            {allLargeLanguageModelItem.provider} ({allLargeLanguageModelItem.slug}{' '}
                            {allLargeLanguageModelItem.parameters.model})
                          </MenuItem>
                        );
                      })}
                    </Select>
                    <FormFieldMessage message={fieldError('llmId')} />
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel
              value='context'
              sx={formPageTabPanelSx}
            >
              <FormControl
                fullWidth
                sx={{ mb: 2 }}
              >
                <TextField
                  name='introLine'
                  label={<Term>intro line</Term>}
                  placeholder='e.g. Hi, this is Alex from Acme. How can I help you today?'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  sx={formPageBasicFieldSx}
                  value={editAgentForm.values.introLine}
                  onChange={editAgentForm.handleChange}
                  onBlur={editAgentForm.handleBlur}
                  error={fieldHasError('introLine')}
                  helperText={
                    fieldError('introLine') ? (
                      <FormFieldHelper message={fieldError('introLine')!} />
                    ) : undefined
                  }
                  FormHelperTextProps={{
                    component: 'div',
                    sx: formPageFieldMessageSx,
                  }}
                />
              </FormControl>
              <FormControl fullWidth>
                <TextField
                  name='context'
                  label={<Term>context</Term>}
                  placeholder='Describe the agent role, tone, goals, and any rules for the conversation…'
                  multiline
                  minRows={24}
                  maxRows={48}
                  fullWidth
                  size='small'
                  sx={formPageContextFieldSx}
                  onChange={editAgentForm.handleChange}
                  onBlur={editAgentForm.handleBlur}
                  value={editAgentForm.values.context}
                  error={fieldHasError('context')}
                  helperText={
                    fieldError('context') ? (
                      <FormFieldHelper message={fieldError('context')!} />
                    ) : undefined
                  }
                  FormHelperTextProps={{
                    component: 'div',
                    sx: formPageFieldMessageSx,
                  }}
                />
              </FormControl>
            </TabPanel>
          </TabContext>
        </Box>
      </FormPageSurface>
    </FormPage>
  );
};
