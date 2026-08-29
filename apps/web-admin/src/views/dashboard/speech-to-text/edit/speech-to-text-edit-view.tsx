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
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useSpeechToTextEditView } from './use-speech-to-text-edit-view';

export const SpeechToTextEditView = () => {
  const { editSpeechToTextForm } = useSpeechToTextEditView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editSpeechToTextForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>edit speech-to-text model</Term>}
      subtitle={<Term>Update provider, encoding, language, and model settings.</Term>}
      info={
        <Term>
          ID and created date are read-only. Change provider, slug, encoding, language, or model,
          then save to apply updates for linked agents.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={editSpeechToTextForm.handleSubmit}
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
              value={editSpeechToTextForm.values.id}
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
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
              value={dateTimeHelper().format(editSpeechToTextForm.values.createdAt)}
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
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
              value={editSpeechToTextForm.values.updatedAt}
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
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
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
              error={fieldHasError('provider')}
              label={<Term>provider</Term>}
              value={editSpeechToTextForm.values.provider.toString()}
              name='provider'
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
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
              error={fieldHasError('sampleRate')}
              label={<Term>sample rate</Term>}
              value={editSpeechToTextForm.values.sampleRate.toString()}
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
              value={editSpeechToTextForm.values.slug}
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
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
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
              error={fieldHasError('encoding')}
              label={<Term>encoding</Term>}
              value={editSpeechToTextForm.values.encoding.toString()}
              name='encoding'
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
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
              error={fieldHasError('language')}
              label={<Term>language</Term>}
              value={editSpeechToTextForm.values.language.toString()}
              name='language'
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
              onChange={editSpeechToTextForm.handleChange}
              onBlur={editSpeechToTextForm.handleBlur}
              error={fieldHasError('model')}
              label={<Term>model</Term>}
              name='model'
              value={editSpeechToTextForm.values.model}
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
