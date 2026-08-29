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
import { CreateDirectInwardDialingSchema } from 'src/models';
import { useDirectInwardDialingCreateView } from './use-direct-inward-dialing-create-view';

export const DirectInwardDialingCreateView = () => {
  const { createDirectInwardDialingForm } = useDirectInwardDialingCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createDirectInwardDialingForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>create did</Term>}
      subtitle={<Term>Register a phone line for agents to receive or place calls.</Term>}
      info={
        <Term>
          Enter the DID number, audio socket endpoint, and line type. The line can be linked to an
          agent after creation.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={createDirectInwardDialingForm.handleSubmit}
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
          <FormControl fullWidth>
            <TextField
              name='didNumber'
              label={<Term>did number</Term>}
              placeholder='e.g. +15551234567'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={createDirectInwardDialingForm.values.didNumber ?? ''}
              onChange={createDirectInwardDialingForm.handleChange}
              onBlur={createDirectInwardDialingForm.handleBlur}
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
              placeholder='Socket host or path'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={createDirectInwardDialingForm.values.audioSocket ?? ''}
              onChange={createDirectInwardDialingForm.handleChange}
              onBlur={createDirectInwardDialingForm.handleBlur}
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
              onChange={createDirectInwardDialingForm.handleChange}
              onBlur={createDirectInwardDialingForm.handleBlur}
              label={<Term>didType</Term>}
              name='didType'
              value={createDirectInwardDialingForm.values.didType ?? ''}
            >
              {Object.values(CreateDirectInwardDialingSchema.shape.didType.Enum).map((didType) => (
                <MenuItem
                  value={didType}
                  key={didType}
                >
                  {didType}
                </MenuItem>
              ))}
            </Select>
            <FormFieldMessage message={fieldError('didType')} />
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
