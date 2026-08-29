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
import { useLargeLanguageModelCreateView } from './use-large-language-model-create-view';

export const LargeLanguageModelCreateView = () => {
  const { createLargeLanguageModelForm } = useLargeLanguageModelCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createLargeLanguageModelForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>create new large-language model</Term>}
      subtitle={<Term>Register an LLM provider, slug, and inference parameters.</Term>}
      info={
        <Term>
          Pick the provider and model, then tune temperature, penalties, and token limits. Agents
          use this profile for conversational reasoning.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={createLargeLanguageModelForm.handleSubmit}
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
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={fieldHasError('provider')}
              label={<Term>provider</Term>}
              name='provider'
              value={createLargeLanguageModelForm.values.provider ?? ''}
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
              value={createLargeLanguageModelForm.values.slug ?? ''}
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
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
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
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
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.apiKey}
              helperText={createLargeLanguageModelForm.errors.parameters?.apiKey}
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
              error={!!createLargeLanguageModelForm.errors.parameters?.model}
            >
              <Term>model</Term>
            </InputLabel>
            <Select
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.model}
              label={<Term>model</Term>}
              name='parameters.model'
              value={createLargeLanguageModelForm.values.parameters?.model ?? ''}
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
            <FormHelperText error={!!createLargeLanguageModelForm.errors.parameters?.model}>
              {createLargeLanguageModelForm.errors.parameters?.model}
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
              value={createLargeLanguageModelForm.values.parameters?.frequencyPenalty ?? ''}
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.frequencyPenalty}
              helperText={createLargeLanguageModelForm.errors.parameters?.frequencyPenalty}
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
              value={createLargeLanguageModelForm.values.parameters?.presencePenalty ?? ''}
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.presencePenalty}
              helperText={createLargeLanguageModelForm.errors.parameters?.presencePenalty}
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
              value={createLargeLanguageModelForm.values.parameters?.temperature ?? ''}
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.temperature}
              helperText={createLargeLanguageModelForm.errors.parameters?.temperature}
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
              value={createLargeLanguageModelForm.values.parameters?.maxTokens ?? ''}
              onChange={createLargeLanguageModelForm.handleChange}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.maxTokens}
              helperText={createLargeLanguageModelForm.errors.parameters?.maxTokens}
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
              error={!!createLargeLanguageModelForm.errors.parameters?.stream}
            >
              <Term>stream</Term>
            </InputLabel>
            <Select
              onChange={(e) => {
                if (isTruthy(e.target.value)) {
                  createLargeLanguageModelForm.setFieldValue('parameters.stream', true);
                } else {
                  createLargeLanguageModelForm.setFieldValue('parameters.stream', false);
                }
              }}
              onBlur={createLargeLanguageModelForm.handleBlur}
              error={!!createLargeLanguageModelForm.errors.parameters?.stream}
              label={<Term>stream</Term>}
              name='parameters.stream'
              value={createLargeLanguageModelForm.values.parameters?.stream ? 'true' : 'false'}
            >
              <MenuItem value={'true'}>
                <Term>True</Term>
              </MenuItem>

              <MenuItem value={'false'}>
                <Term>False</Term>
              </MenuItem>
            </Select>
            <FormHelperText error={!!createLargeLanguageModelForm.errors.parameters?.stream}>
              {createLargeLanguageModelForm.errors.parameters?.stream}
            </FormHelperText>
          </FormControl>
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
