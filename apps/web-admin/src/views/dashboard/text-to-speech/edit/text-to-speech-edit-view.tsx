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
import {
  CreateSpeechToTextSchema,
  CreateTextToSpeechSchema,
  EditTextToSpeechSchema,
} from 'src/models';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useTextToSpeechEditView } from './use-text-to-speech-edit-view';

export const TextToSpeechEditView = () => {
  const { editTextToSpeechForm } = useTextToSpeechEditView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editTextToSpeechForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>edit text-to-speech model</Term>}
      subtitle={<Term>Update provider, voice, encoding, and sample rate.</Term>}
      info={
        <Term>
          ID and created date cannot be changed. Adjust provider, speaker, slug, encoding, or sample
          rate, then save to refresh linked agents.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={editTextToSpeechForm.handleSubmit}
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
              value={editTextToSpeechForm.values.id}
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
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
              value={dateTimeHelper().format(editTextToSpeechForm.values.createdAt)}
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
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
              value={editTextToSpeechForm.values.updatedAt}
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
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
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('provider')}
          >
            <InputLabel shrink>
              <Term>provider</Term>
            </InputLabel>
            <Select
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
              error={fieldHasError('provider')}
              label={<Term>provider</Term>}
              value={editTextToSpeechForm.values.provider.toString()}
              name='provider'
            >
              {Object.values(CreateTextToSpeechSchema.shape.provider.Enum).map((provider) => {
                return (
                  <MenuItem
                    value={provider}
                    key={provider}
                  >
                    {provider}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('provider')} />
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
            error={fieldHasError('sampleRate')}
          >
            <InputLabel shrink>
              <Term>sample rate</Term>
            </InputLabel>
            <Select
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
              error={fieldHasError('sampleRate')}
              label={<Term>sample rate</Term>}
              value={editTextToSpeechForm.values.sampleRate.toString()}
              name='sampleRate'
            >
              {Object.values(CreateSpeechToTextSchema.shape.sampleRate.Enum).map((sampleRate) => {
                return (
                  <MenuItem
                    value={sampleRate}
                    key={sampleRate}
                  >
                    {sampleRate}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('sampleRate')} />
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
            error={fieldHasError('speaker')}
          >
            <InputLabel shrink>
              <Term>speaker</Term>
            </InputLabel>
            <Select
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
              error={fieldHasError('speaker')}
              label={<Term>speaker</Term>}
              value={editTextToSpeechForm.values.speaker}
              name='speaker'
            >
              {Object.values(EditTextToSpeechSchema.shape.speaker.Enum).map((speaker) => {
                return (
                  <MenuItem
                    value={speaker}
                    key={speaker}
                  >
                    {speaker}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('speaker')} />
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
              label={<Term>slug</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editTextToSpeechForm.values.slug}
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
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
            error={fieldHasError('encoding')}
          >
            <InputLabel shrink>
              <Term>encoding</Term>
            </InputLabel>
            <Select
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
              error={fieldHasError('encoding')}
              label={<Term>encoding</Term>}
              value={editTextToSpeechForm.values.encoding}
              name='encoding'
            >
              {Object.values(EditTextToSpeechSchema.shape.encoding.Enum).map((encoding) => {
                return (
                  <MenuItem
                    value={encoding}
                    key={encoding}
                  >
                    {encoding}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('encoding')} />
          </FormControl>
        </Grid>

        {/* <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('language')}
          >
            <InputLabel shrink>
              <Term>language</Term>
            </InputLabel>
            <Select
              onChange={editTextToSpeechForm.handleChange}
              onBlur={editTextToSpeechForm.handleBlur}
              error={fieldHasError('language')}
              label={<Term>language</Term>}
              value={editTextToSpeechForm.values.language}
              name='language'
            >
              {Object.values(EditTextToSpeechSchema.shape.language.Enum).map((language) => {
                return (
                  <MenuItem
                    value={language}
                    key={language}
                  >
                    {language}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('language')} />
          </FormControl>
        </Grid> */}
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
