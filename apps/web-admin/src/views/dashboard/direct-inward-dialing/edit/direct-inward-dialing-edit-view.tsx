import { FormControl, Grid, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import {
  FormFieldHelper,
  FormFieldMessage,
  FormPageFormActionsBar,
  FormPageSimpleFormLayout,
  FormPageSubmitButton,
  createFormFieldErrorHelpers,
  formPageBasicFieldSx,
  formPageFieldMessageSx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { DirectInwardDialingSchema } from 'src/models';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useDirectInwardDialingEditView } from './use-direct-inward-dialing-edit-view';

export const DirectInwardDialingEditView = () => {
  const { editDirectInwardDialingForm } = useDirectInwardDialingEditView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editDirectInwardDialingForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>edit direct-inward-dialing model</Term>}
      subtitle={<Term>Update phone line number, audio socket, and line type.</Term>}
      info={
        <Term>
          ID and created date are fixed. Edit the DID number, audio socket endpoint, or line type,
          then save to update agents linked to this line.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={editDirectInwardDialingForm.handleSubmit}
      >
        <Grid
          item
          xs={12}
        >
          <FormPageFormActionsBar>
            <FormPageSubmitButton>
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
              value={editDirectInwardDialingForm.values.id}
              onChange={editDirectInwardDialingForm.handleChange}
              onBlur={editDirectInwardDialingForm.handleBlur}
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
              name='createdAt'
              label={<Term>created at</Term>}
              type='text'
              disabled
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={dateTimeHelper().format(editDirectInwardDialingForm.values.createdAt)}
              onChange={editDirectInwardDialingForm.handleChange}
              onBlur={editDirectInwardDialingForm.handleBlur}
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
              type='text'
              disabled
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editDirectInwardDialingForm.values.updatedAt}
              onChange={editDirectInwardDialingForm.handleChange}
              onBlur={editDirectInwardDialingForm.handleBlur}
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
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='didNumber'
              label={<Term>did number</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editDirectInwardDialingForm.values.didNumber}
              onChange={editDirectInwardDialingForm.handleChange}
              onBlur={editDirectInwardDialingForm.handleBlur}
              error={fieldHasError('didNumber')}
              helperText={
                fieldError('didNumber') ? (
                  <FormFieldHelper message={fieldError('didNumber')!} />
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
              name='audioSocket'
              label={<Term>audio socket</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editDirectInwardDialingForm.values.audioSocket}
              onChange={editDirectInwardDialingForm.handleChange}
              onBlur={editDirectInwardDialingForm.handleBlur}
              error={fieldHasError('audioSocket')}
              helperText={
                fieldError('audioSocket') ? (
                  <FormFieldHelper message={fieldError('audioSocket')!} />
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
            error={fieldHasError('didType')}
          >
            <InputLabel shrink>
              <Term>didType</Term>
            </InputLabel>
            <Select
              value={editDirectInwardDialingForm.values.didType}
              onChange={editDirectInwardDialingForm.handleChange}
              onBlur={editDirectInwardDialingForm.handleBlur}
              error={fieldHasError('didType')}
              label={<Term>didType</Term>}
              name='didType'
            >
              {Object.values(DirectInwardDialingSchema.shape.didType.Enum).map((didType) => {
                return (
                  <MenuItem
                    value={didType}
                    key={didType}
                  >
                    {didType}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('didType')} />
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
