import { FormControl, Grid, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import { beautyJSON } from '@repo/ui';
import {
  FormFieldHelper,
  FormFieldMessage,
  FormPageFormActionsBar,
  FormPageSimpleFormLayout,
  FormPageSubmitButton,
  createFormFieldErrorHelpers,
  formPageBasicFieldSx,
  formPageContextFieldSx,
  formPageFieldMessageSx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { FunctionSchema } from 'src/models/function-model';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useFunctionEditView } from './use-function-edit-view';

export const FunctionEditView = () => {
  const { editFunctionForm, isSubmittingChanges } = useFunctionEditView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editFunctionForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term>edit function</Term>}
      subtitle={<Term>View and update a callable API function for agents.</Term>}
      info={
        <Term>
          Metadata fields show record details. Edit name, slug, type, mapping, and JSON config, then
          save. API config and parameter must remain valid JSON.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={editFunctionForm.handleSubmit}
      >
        <Grid
          item
          xs={12}
        >
          <FormPageFormActionsBar>
            <FormPageSubmitButton disabled={isSubmittingChanges}>
              <Term>update</Term>
            </FormPageSubmitButton>
          </FormPageFormActionsBar>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='id'
              label={<Term>id</Term>}
              type='text'
              disabled
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={editFunctionForm.values.id}
              error={fieldHasError('id')}
              helperText={
                fieldError('id') ? <FormFieldHelper message={fieldError('id')!} /> : undefined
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
              name='name'
              label={<Term>function name</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={editFunctionForm.values.name}
              error={fieldHasError('name')}
              helperText={
                fieldError('name') ? <FormFieldHelper message={fieldError('name')!} /> : undefined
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
              label={<Term>function description</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={editFunctionForm.values.description}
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
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={editFunctionForm.values.slug}
              error={fieldHasError('slug')}
              helperText={
                fieldError('slug') ? <FormFieldHelper message={fieldError('slug')!} /> : undefined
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
              value={[true, 'true'].includes(editFunctionForm.values.mapping) ? 'true' : 'false'}
              onChange={(e) =>
                editFunctionForm.setFieldValue(
                  'mapping',
                  [true, 'true'].includes(e.target.value) ? true : false
                )
              }
              onBlur={editFunctionForm.handleBlur}
              error={fieldHasError('mapping')}
              label={<Term>mapping</Term>}
              name='mapping'
            >
              <MenuItem value={'true'}>
                <Term>Yes</Term>
              </MenuItem>

              <MenuItem value={'false'}>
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
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              error={fieldHasError('type')}
              label={<Term>type</Term>}
              value={editFunctionForm.values.type}
              name='type'
            >
              {Object.values(FunctionSchema.shape.type.Enum).map((type) => {
                return (
                  <MenuItem
                    value={type}
                    key={type}
                  >
                    <Term>{type}</Term>
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('type')} />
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
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={dateTimeHelper().format(editFunctionForm.values.createdAt)}
              error={fieldHasError('createdAt')}
              helperText={
                fieldError('createdAt') ? (
                  <FormFieldHelper message={fieldError('createdAt')!} />
                ) : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid>

        {/* <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='updatedAt'
              label={<Term>updated at</Term>}
              disabled
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={editFunctionForm.values.updatedAt}
              error={fieldHasError('updatedAt')}
              helperText={
                fieldError('updatedAt') ? (
                  <FormFieldHelper message={fieldError('updatedAt')!} />
                ) : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid> */}

        <Grid
          item
          xs={12}
        >
          <FormControl fullWidth>
            <TextField
              name='apiConfig'
              label={<Term>api config</Term>}
              multiline
              minRows={6}
              maxRows={16}
              sx={formPageContextFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={beautyJSON(editFunctionForm.values.apiConfig)}
              error={!!editFunctionForm.errors.apiConfig}
              helperText={!!editFunctionForm.errors.apiConfig && 'not accepted format'}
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
              multiline
              minRows={8}
              maxRows={16}
              sx={formPageContextFieldSx}
              onChange={editFunctionForm.handleChange}
              onBlur={editFunctionForm.handleBlur}
              value={beautyJSON(editFunctionForm.values.parameter)}
              error={!!editFunctionForm.errors.parameter}
              helperText={!!editFunctionForm.errors.parameter && 'not accepted format'}
            />
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
