import {
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { isTruthy } from '@repo/ui';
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
import { LargeLanguageModel, LargeLanguageProvider } from 'src/models';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useLargeLanguageModelEditView } from './use-large-language-model-edit-view';

export const LargeLanguageModelEditView = () => {
  const { editLargeLanguageModelForm } = useLargeLanguageModelEditView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editLargeLanguageModelForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>edit large-language model</Term>}
      subtitle={<Term>Update provider, slug, and inference parameters.</Term>}
      info={
        <Term>
          Read-only fields show record metadata. Adjust provider, slug, or parameters below, then
          save to update agents using this LLM profile.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={editLargeLanguageModelForm.handleSubmit}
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
              value={editLargeLanguageModelForm.values.id}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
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
              value={dateTimeHelper().format(editLargeLanguageModelForm.values.createdAt)}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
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
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={fieldHasError('provider')}
              label={<Term>provider</Term>}
              value={editLargeLanguageModelForm.values.provider}
              name='provider'
            >
              {Object.values(LargeLanguageProvider).map((provider) => {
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
          <FormControl fullWidth>
            <TextField
              name='slug'
              label={<Term>slug</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editLargeLanguageModelForm.values.slug}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={fieldHasError('slug')}
              helperText={
                fieldError('slug') ? <FormFieldHelper message={fieldError('slug')!} /> : undefined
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
              name='url'
              label={<Term>url</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editLargeLanguageModelForm.values.url}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={fieldHasError('url')}
              helperText={
                fieldError('url') ? <FormFieldHelper message={fieldError('url')!} /> : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid> */}

        <Grid
          item
          xs={12}
        >
          <Typography>Parameters</Typography>
          <Divider />
        </Grid>

        {/* <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='parameters.apiKey'
              label={<Term>api key</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editLargeLanguageModelForm.values.parameters?.apiKey}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={!!editLargeLanguageModelForm.errors.parameters?.apiKey}
              helperText={editLargeLanguageModelForm.errors.parameters?.apiKey}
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
          >
            <InputLabel
              shrink
              error={!!editLargeLanguageModelForm.errors.parameters?.model}
            >
              <Term>model</Term>
            </InputLabel>
            <Select
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={!!editLargeLanguageModelForm.errors.parameters?.model}
              label={<Term>model</Term>}
              value={editLargeLanguageModelForm.values.parameters?.model}
              name='parameters.model'
            >
              {Object.values(LargeLanguageModel).map((model) => {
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
            <FormHelperText error={!!editLargeLanguageModelForm.errors.parameters?.model}>
              {editLargeLanguageModelForm.errors.parameters?.model}
            </FormHelperText>
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='parameters.frequencyPenalty'
              label={<Term>frequency penalty</Term>}
              type='number'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editLargeLanguageModelForm.values.parameters?.frequencyPenalty}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={!!editLargeLanguageModelForm.errors.parameters?.frequencyPenalty}
              helperText={editLargeLanguageModelForm.errors.parameters?.frequencyPenalty}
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
              name='parameters.presencePenalty'
              label={<Term>presence penalty</Term>}
              type='number'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editLargeLanguageModelForm.values.parameters?.presencePenalty}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={!!editLargeLanguageModelForm.errors.parameters?.presencePenalty}
              helperText={editLargeLanguageModelForm.errors.parameters?.presencePenalty}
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
              name='parameters.temperature'
              label={<Term>temperature</Term>}
              type='number'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              value={editLargeLanguageModelForm.values.parameters?.temperature}
              error={!!editLargeLanguageModelForm.errors.parameters?.temperature}
              helperText={editLargeLanguageModelForm.errors.parameters?.temperature}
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
              name='parameters.maxTokens'
              label={<Term>max token</Term>}
              type='number'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              onChange={editLargeLanguageModelForm.handleChange}
              onBlur={editLargeLanguageModelForm.handleBlur}
              value={editLargeLanguageModelForm.values.parameters?.maxTokens}
              error={!!editLargeLanguageModelForm.errors.parameters?.maxTokens}
              helperText={editLargeLanguageModelForm.errors.parameters?.maxTokens}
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
          >
            <InputLabel
              shrink
              error={!!editLargeLanguageModelForm.errors.parameters?.stream}
            >
              <Term>stream</Term>
            </InputLabel>
            <Select
              onChange={(e) => {
                if (isTruthy(e.target.value)) {
                  editLargeLanguageModelForm.setFieldValue('parameters.stream', true);
                } else {
                  editLargeLanguageModelForm.setFieldValue('parameters.stream', false);
                }
              }}
              onBlur={editLargeLanguageModelForm.handleBlur}
              error={!!editLargeLanguageModelForm.errors.parameters?.stream}
              label={<Term>stream</Term>}
              value={editLargeLanguageModelForm.values.parameters?.stream ? 'true' : 'false'}
              name='parameters.stream'
            >
              <MenuItem value={'true'}>
                <Term>True</Term>
              </MenuItem>

              <MenuItem value={'false'}>
                <Term>False</Term>
              </MenuItem>
            </Select>
            <FormHelperText error={!!editLargeLanguageModelForm.errors.parameters?.stream}>
              {editLargeLanguageModelForm.errors.parameters?.stream}
            </FormHelperText>
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
