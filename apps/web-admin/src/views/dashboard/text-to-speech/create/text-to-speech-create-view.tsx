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
import { CreateTextToSpeechSchema } from 'src/models';
import { useTextToSpeechCreateView } from './use-text-to-speech-create-view';

export const TextToSpeechCreateView = () => {
  const { createTextToSpeechForm } = useTextToSpeechCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createTextToSpeechForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>create new text-to-speech model</Term>}
      subtitle={<Term>Configure provider, voice, encoding, and sample rate for synthesis.</Term>}
      info={
        <Term>
          Set the TTS provider, speaker, slug, and audio settings. Linked agents use this profile
          for spoken responses.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={createTextToSpeechForm.handleSubmit}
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
              onChange={createTextToSpeechForm.handleChange}
              onBlur={createTextToSpeechForm.handleBlur}
              error={fieldHasError('provider')}
              label={<Term>provider</Term>}
              name='provider'
              value={createTextToSpeechForm.values.provider ?? ''}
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
              onChange={createTextToSpeechForm.handleChange}
              onBlur={createTextToSpeechForm.handleBlur}
              error={fieldHasError('sampleRate')}
              label={<Term>sample rate</Term>}
              name='sampleRate'
              value={createTextToSpeechForm.values.sampleRate ?? ''}
            >
              {Object.values(CreateTextToSpeechSchema.shape.sampleRate.Enum).map((sampleRate) => {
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
              onChange={createTextToSpeechForm.handleChange}
              onBlur={createTextToSpeechForm.handleBlur}
              error={fieldHasError('speaker')}
              label={<Term>speaker</Term>}
              name='speaker'
              value={createTextToSpeechForm.values.speaker ?? ''}
            >
              {Object.values(CreateTextToSpeechSchema.shape.speaker.Enum).map((speaker) => {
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
              value={createTextToSpeechForm.values.slug ?? ''}
              onChange={createTextToSpeechForm.handleChange}
              onBlur={createTextToSpeechForm.handleBlur}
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
              onChange={createTextToSpeechForm.handleChange}
              onBlur={createTextToSpeechForm.handleBlur}
              error={fieldHasError('encoding')}
              label={<Term>encoding</Term>}
              name='encoding'
              value={createTextToSpeechForm.values.encoding ?? ''}
            >
              {Object.values(CreateTextToSpeechSchema.shape.encoding.Enum).map((encoding) => {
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
              onChange={createTextToSpeechForm.handleChange}
              onBlur={createTextToSpeechForm.handleBlur}
              error={fieldHasError('language')}
              label={<Term>language</Term>}
              name='language'
              value={createTextToSpeechForm.values.language ?? ''}
            >
              {Object.values(CreateTextToSpeechSchema.shape.language.Enum).map((language) => {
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
