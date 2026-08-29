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
import { CreateSpeechToTextSchema } from 'src/models';
import { useSpeechToTextCreateView } from './use-speach-to-text-create-view';

export const SpeechToTextCreateView = () => {
  const { createSpeechToTextForm } = useSpeechToTextCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createSpeechToTextForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>create new speech-to-text model</Term>}
      subtitle={<Term>Configure provider, encoding, language, and model for transcription.</Term>}
      info={
        <Term>
          Choose the STT provider and model settings. Agents reference this configuration when
          converting caller audio to text.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={createSpeechToTextForm.handleSubmit}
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
            error={fieldHasError('provider')}
          >
            <InputLabel shrink>
              <Term>provider</Term>
            </InputLabel>
            <Select
              onChange={createSpeechToTextForm.handleChange}
              onBlur={createSpeechToTextForm.handleBlur}
              error={fieldHasError('provider')}
              label={<Term>provider</Term>}
              name='provider'
              value={createSpeechToTextForm.values.provider ?? ''}
            >
              {Object.values(CreateSpeechToTextSchema.shape.provider.Enum).map((provider) => {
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

        {/* <Grid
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
              onChange={createSpeechToTextForm.handleChange}
              onBlur={createSpeechToTextForm.handleBlur}
              error={fieldHasError('sampleRate')}
              label={<Term>sample rate</Term>}
              name='sampleRate'
              value={createSpeechToTextForm.values.sampleRate ?? ''}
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
        </Grid> */}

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
              value={createSpeechToTextForm.values.slug ?? ''}
              onChange={createSpeechToTextForm.handleChange}
              onBlur={createSpeechToTextForm.handleBlur}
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
              onChange={createSpeechToTextForm.handleChange}
              onBlur={createSpeechToTextForm.handleBlur}
              error={fieldHasError('encoding')}
              label={<Term>encoding</Term>}
              name='encoding'
              value={createSpeechToTextForm.values.encoding ?? ''}
            >
              {Object.values(CreateSpeechToTextSchema.shape.encoding.Enum).map((encoding) => {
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

        <Grid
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
              onChange={createSpeechToTextForm.handleChange}
              onBlur={createSpeechToTextForm.handleBlur}
              error={fieldHasError('language')}
              label={<Term>language</Term>}
              name='language'
              value={createSpeechToTextForm.values.language ?? ''}
            >
              {Object.values(CreateSpeechToTextSchema.shape.language.Enum).map((language) => {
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
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('model')}
          >
            <InputLabel shrink>
              <Term>model</Term>
            </InputLabel>
            <Select
              onChange={createSpeechToTextForm.handleChange}
              onBlur={createSpeechToTextForm.handleBlur}
              error={fieldHasError('model')}
              label={<Term>model</Term>}
              name='model'
              value={createSpeechToTextForm.values.model ?? ''}
            >
              {Object.values(CreateSpeechToTextSchema.shape.model.Enum).map((model) => {
                return (
                  <MenuItem
                    value={model}
                    key={model}
                  >
                    {model}
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('model')} />
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
