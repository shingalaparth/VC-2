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
import { FunctionSchema } from 'src/models/function-model';
import { useFunctionCreateView } from './use-function-create-view';

type FunctionCreateTab = 'basic' | 'api';

export const FunctionCreateView = () => {
  const [activeTab, setActiveTab] = useState<FunctionCreateTab>('basic');
  const { createFunctionForm } = useFunctionCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createFunctionForm);

  return (
    <FormPage>
      <FormPageHeading
        title={<Term transform='capitalize'>create function</Term>}
        subtitle={
          <Term>Define a callable API function for agents to invoke during conversations.</Term>
        }
      />

      <FormPageSurface flush>
        <FormPageSurfaceHeader>
          <Term>
            Use Basic info for name, slug, type, and mapping, then switch to API config for JSON
            endpoint settings and parameters.
          </Term>
        </FormPageSurfaceHeader>

        <Box
          component='form'
          onSubmit={createFunctionForm.handleSubmit}
          sx={{ ...formPageFormBodySx, pt: 0 }}
        >
          <TabContext value={activeTab}>
            <Box sx={formPageTabsBarSx}>
              <TabList
                variant='standard'
                scrollButtons={false}
                onChange={(_, value: FunctionCreateTab) => setActiveTab(value)}
                sx={formPageTabsSx}
              >
                <Tab
                  label={<Term transform='capitalize'>basic info</Term>}
                  value='basic'
                />
                <Tab
                  label={<Term transform='capitalize'>api config</Term>}
                  value='api'
                />
              </TabList>
              <FormPageSubmitButton sx={formPageTabsBarButtonSx}>
                <Term>create</Term>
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
                      name='name'
                      label={<Term>name</Term>}
                      placeholder='e.g. lookup order'
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={createFunctionForm.values.name}
                      onChange={createFunctionForm.handleChange}
                      onBlur={createFunctionForm.handleBlur}
                      error={fieldHasError('name')}
                      helperText={
                        fieldError('name') ? (
                          <FormFieldHelper message={fieldError('name')!} />
                        ) : undefined
                      }
                      FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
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
                      name='description'
                      label={<Term>description</Term>}
                      placeholder='What this function does'
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={createFunctionForm.values.description}
                      onChange={createFunctionForm.handleChange}
                      onBlur={createFunctionForm.handleBlur}
                      error={fieldHasError('description')}
                      helperText={
                        fieldError('description') ? (
                          <FormFieldHelper message={fieldError('description')!} />
                        ) : undefined
                      }
                      FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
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
                      name='slug'
                      label={<Term>slug name</Term>}
                      placeholder='e.g. lookup-order'
                      InputLabelProps={{ shrink: true }}
                      sx={formPageBasicFieldSx}
                      value={createFunctionForm.values.slug}
                      onChange={createFunctionForm.handleChange}
                      onBlur={createFunctionForm.handleBlur}
                      error={fieldHasError('slug')}
                      helperText={
                        fieldError('slug') ? (
                          <FormFieldHelper message={fieldError('slug')!} />
                        ) : undefined
                      }
                      FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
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
                    error={fieldHasError('mapping')}
                  >
                    <InputLabel shrink>
                      <Term>mapping</Term>
                    </InputLabel>
                    <Select
                      value={
                        [true, 'true'].includes(createFunctionForm.values.mapping)
                          ? 'true'
                          : 'false'
                      }
                      onChange={(e) =>
                        createFunctionForm.setFieldValue(
                          'mapping',
                          [true, 'true'].includes(e.target.value) ? true : false
                        )
                      }
                      onBlur={createFunctionForm.handleBlur}
                      label={<Term>mapping</Term>}
                      name='mapping'
                    >
                      <MenuItem value='true'>
                        <Term>Yes</Term>
                      </MenuItem>
                      <MenuItem value='false'>
                        <Term>No</Term>
                      </MenuItem>
                    </Select>
                    <FormFieldMessage message={fieldError('mapping')} />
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
                    error={fieldHasError('type')}
                  >
                    <InputLabel shrink>
                      <Term>type</Term>
                    </InputLabel>
                    <Select
                      onChange={createFunctionForm.handleChange}
                      onBlur={createFunctionForm.handleBlur}
                      label={<Term>type</Term>}
                      name='type'
                      value={createFunctionForm.values.type ?? ''}
                    >
                      {Object.values(FunctionSchema.shape.type.Enum).map((type) => (
                        <MenuItem
                          value={type}
                          key={type}
                        >
                          <Term>{type}</Term>
                        </MenuItem>
                      ))}
                    </Select>
                    <FormFieldMessage message={fieldError('type')} />
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel
              value='api'
              sx={formPageTabPanelSx}
            >
              <Grid
                container
                spacing={4}
              >
                <Grid
                  item
                  xs={12}
                >
                  <FormControl fullWidth>
                    <TextField
                      name='apiConfig'
                      label={<Term>api config</Term>}
                      placeholder='JSON object for endpoint URL, method, headers…'
                      multiline
                      minRows={4}
                      maxRows={10}
                      InputLabelProps={{ shrink: true }}
                      sx={formPageContextFieldSx}
                      value={createFunctionForm.values.apiConfig ?? ''}
                      onChange={createFunctionForm.handleChange}
                      onBlur={createFunctionForm.handleBlur}
                      error={!!createFunctionForm.errors.apiConfig}
                      helperText={!!createFunctionForm.errors.apiConfig && 'not accepted format'}
                    />
                  </FormControl>
                </Grid>

                <Grid
                  item
                  xs={12}
                >
                  <FormControl fullWidth>
                    <TextField
                      name='parameter'
                      label={<Term>parameter</Term>}
                      placeholder='JSON schema or parameter definition for the function call'
                      multiline
                      minRows={24}
                      maxRows={48}
                      InputLabelProps={{ shrink: true }}
                      sx={formPageContextFieldSx}
                      value={createFunctionForm.values.parameter ?? ''}
                      onChange={createFunctionForm.handleChange}
                      onBlur={createFunctionForm.handleBlur}
                      error={!!createFunctionForm.errors.parameter}
                      helperText={!!createFunctionForm.errors.parameter && 'not accepted format'}
                    />
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>
          </TabContext>
        </Box>
      </FormPageSurface>
    </FormPage>
  );
};
