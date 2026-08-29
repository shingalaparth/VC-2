import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import {
  FormFieldMessage,
  FormPageFormActionsBar,
  FormPageSimpleFormLayout,
  FormPageSubmitButton,
  formPageBasicFieldSx,
  formPageContextFieldSx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { Upload } from 'src/components/upload';
import { varAlpha } from 'src/theme/styles';
import { downloadCampaignSampleCsv } from '../shared/campaign-sample-csv';
import { CampaignCsvMappingModal } from '../components/campaign-csv-mapping-modal';
import { CAMPAIGN_CSV_ACCEPT, useCampaignCreateView } from './use-campaign-create-view';

export const CampaignCreateView = () => {
  const {
    agents,
    name,
    setName,
    agentId,
    setAgentId,
    csvFiles,
    csvUploadErrors,
    csvUploading,
    handleCsvDrop,
    handleRemoveCsvFile,
    handleRemoveAllCsvFiles,
    mappingModalState,
    closeMappingModal,
    handleConfirmMapping,
    maxConcurrentCalls,
    setMaxConcurrentCalls,

    submitting,
    touched,
    totalCsvRows,
    remainingCsvSlots,
    maxCsvFiles,
    maxContacts,
    batchSize,
    handleSubmit,
    scheduleEnabled,
    setScheduleEnabled,
    timezone,
    setTimezone,
    timezones,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    windows,
    addWindow,
    removeWindow,
    updateWindow,
    maxWindows,
  } = useCampaignCreateView();

  const csvInvalid = touched && csvUploadErrors.length > 0 && totalCsvRows === 0;
  const csvValid = touched && totalCsvRows > 0;
  const csvUploadDisabled = csvUploading || remainingCsvSlots <= 0;

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>create campaign</Term>}
      subtitle={
        <Term>
          Upload outbound CSV files, validate format, and queue a campaign for batched calling.
        </Term>
      }
      info={
        <Term>{`CSV format: mobile,cust_name,agent_name. Upload up to ${maxCsvFiles} CSV files (${maxContacts} contacts max). The intro line is taken from the selected agent when you save. Calls are processed in batches of ${batchSize}.`}</Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={handleSubmit}
        noValidate
      >
        <Grid
          item
          xs={12}
        >
          <FormPageFormActionsBar>
            <FormPageSubmitButton disabled={submitting || csvUploading}>
              <Term>{submitting ? 'creating…' : 'create campaign'}</Term>
            </FormPageSubmitButton>
          </FormPageFormActionsBar>
        </Grid>

        <Grid
          item
          xs={12}
          md={4}
        >
          <TextField
            fullWidth
            label={<Term>campaign name</Term>}
            placeholder='e.g. March follow-up'
            value={name}
            onChange={(e) => setName(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={formPageBasicFieldSx}
            required
          />
        </Grid>

        <Grid
          item
          xs={12}
          md={4}
        >
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            required
          >
            <InputLabel shrink>
              <Term>agent</Term>
            </InputLabel>
            <Select
              name='agentId'
              value={agentId}
              label={<Term>agent</Term>}
              onChange={(e) => setAgentId(e.target.value)}
              displayEmpty
            >
              <MenuItem
                disabled
                value=''
              >
                <Box
                  component='span'
                  className='form-select-placeholder'
                >
                  <Term>select agent</Term>
                </Box>
              </MenuItem>
              {agents.map((agent) => (
                <MenuItem
                  key={agent.id}
                  value={agent.id}
                >
                  {agent.agentName}
                </MenuItem>
              ))}
            </Select>
            {!agentId && touched ? <FormFieldMessage message='Agent is required.' /> : null}
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={4}
        >
          <TextField
            fullWidth
            type='number'
            label={<Term>max concurrent calls (optional)</Term>}
            placeholder={`Default ${batchSize}`}
            value={maxConcurrentCalls}
            onChange={(e) => setMaxConcurrentCalls(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: 1, max: 100, step: 1 }}
            sx={formPageBasicFieldSx}
          />
        </Grid>

        <Grid
          item
          xs={12}
        >
          <Divider sx={{ mb: 2 }} />
          <FormControlLabel
            control={
              <Switch
                checked={scheduleEnabled}
                onChange={(e) => setScheduleEnabled(e.target.checked)}
              />
            }
            label={<Term transform='capitalize'>schedule calling window (optional)</Term>}
          />
          <Typography
            variant='caption'
            color='text.secondary'
            sx={{ display: 'block', mt: 0.5 }}
          >
            <Term>
              Limit dialing to a date range and daily hours in a timezone. Leave off to dial
              anytime.
            </Term>
          </Typography>
        </Grid>

        {scheduleEnabled ? (
          <>
            <Grid
              item
              xs={12}
            >
              <Typography
                variant='subtitle2'
                fontWeight={600}
                sx={{ mb: 0.5 }}
              >
                <Term transform='capitalize'>daily calling windows</Term>
              </Typography>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ display: 'block', mb: 1.5 }}
              >
                <Term>
                  One or more time ranges dialed each day (e.g. 9–11am, 2–4pm). Windows can&apos;t
                  overlap.
                </Term>
              </Typography>

              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 2,
                    width: 1,
                    alignItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      flex: { xs: '1 1 100%', md: '0 0 25%' },
                      minWidth: { xs: '100%', md: 0 },
                    }}
                  >
                    <Autocomplete
                      options={timezones}
                      value={timezones.find((tz) => tz.value === timezone) ?? null}
                      onChange={(_, option) => setTimezone(option?.value ?? '')}
                      getOptionLabel={(option) => option.label}
                      isOptionEqualToValue={(option, value) => option.value === value.value}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          fullWidth
                          label={<Term>timezone</Term>}
                          InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                          sx={formPageBasicFieldSx}
                        />
                      )}
                    />
                  </Box>

                  <Box sx={{ flex: '1 1 0', minWidth: { xs: '100%', sm: 140 } }}>
                    <DatePicker
                      label='Start date'
                      value={startDate}
                      onChange={setStartDate}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          sx: formPageBasicFieldSx,
                          InputLabelProps: { shrink: true },
                        },
                      }}
                    />
                  </Box>

                  <Box sx={{ flex: '1 1 0', minWidth: { xs: '100%', sm: 140 } }}>
                    <DatePicker
                      label='End date'
                      value={endDate}
                      onChange={setEndDate}
                      minDate={startDate ?? undefined}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          sx: formPageBasicFieldSx,
                          InputLabelProps: { shrink: true },
                        },
                      }}
                    />
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 1.5,
                    bgcolor: (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
                    border: (theme) =>
                      `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.16)}`,
                  }}
                >
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    fontWeight={600}
                    sx={{
                      display: 'block',
                      mb: 1.5,
                      textTransform: 'uppercase',
                      letterSpacing: 0.4,
                    }}
                  >
                    <Term transform='capitalize'>time slots</Term>
                  </Typography>

                  <Stack spacing={1.5}>
                    {windows.map((window, index) => (
                      <Box
                        key={index}
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 2,
                          width: 1,
                          alignItems: 'center',
                          p: 1.5,
                          borderRadius: 1,
                          bgcolor: 'background.paper',
                          border: (theme) =>
                            `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.12)}`,
                        }}
                      >
                        <Box sx={{ flex: '1 1 0', minWidth: { xs: '100%', sm: 140 } }}>
                          <TimePicker
                            label='Start time'
                            value={window.start}
                            onChange={(value) => updateWindow(index, 'start', value)}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                sx: formPageBasicFieldSx,
                                InputLabelProps: { shrink: true },
                              },
                            }}
                          />
                        </Box>

                        <Box sx={{ flex: '1 1 0', minWidth: { xs: '100%', sm: 140 } }}>
                          <TimePicker
                            label='End time'
                            value={window.end}
                            onChange={(value) => updateWindow(index, 'end', value)}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                sx: formPageBasicFieldSx,
                                InputLabelProps: { shrink: true },
                              },
                            }}
                          />
                        </Box>

                        <Box sx={{ flexShrink: 0 }}>
                          <Button
                            variant='outlined'
                            color='error'
                            size='small'
                            onClick={() => removeWindow(index)}
                            disabled={windows.length <= 1}
                          >
                            <Term transform='capitalize'>delete</Term>
                          </Button>
                        </Box>
                      </Box>
                    ))}
                  </Stack>

                  <Box sx={{ mt: 1.5 }}>
                    <Button
                      variant='outlined'
                      size='small'
                      startIcon={<AddOutlinedIcon />}
                      onClick={addWindow}
                      disabled={windows.length >= maxWindows}
                      sx={{ bgcolor: 'background.paper' }}
                    >
                      <Term transform='capitalize'>add time slot</Term>
                    </Button>
                  </Box>
                </Box>
              </Stack>
            </Grid>
          </>
        ) : null}

        <Grid
          item
          xs={12}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              mb: 1,
            }}
          >
            <Typography
              variant='subtitle2'
              fontWeight={600}
            >
              <Term>call list (csv upload)</Term>
            </Typography>
            <Button
              variant='outlined'
              size='small'
              startIcon={<FileDownloadOutlinedIcon />}
              onClick={downloadCampaignSampleCsv}
              sx={{ flexShrink: 0 }}
            >
              <Term transform='capitalize'>download sample csv</Term>
            </Button>
          </Box>
          <Typography
            variant='caption'
            color='text.secondary'
            sx={{ display: 'block', mb: 1.5 }}
          >
            Upload one or more CSV files (max {maxCsvFiles}). Only mobile is required in column 1.
            The intro line for every contact is set from the selected agent when you save. Optional
            columns 2–3 support {'{cust_name}'} and {'{agent_name}'} tokens in that intro. Contacts
            are imported only when you save the campaign.
          </Typography>
          <Upload
            multiple
            accept={CAMPAIGN_CSV_ACCEPT}
            maxFiles={remainingCsvSlots}
            disabled={csvUploadDisabled}
            error={csvInvalid}
            value={csvFiles.map((entry) => entry.file)}
            onDrop={(acceptedFiles) => {
              void handleCsvDrop(acceptedFiles);
            }}
            onRemove={handleRemoveCsvFile}
            onRemoveAll={csvFiles.length > 0 ? handleRemoveAllCsvFiles : undefined}
            helperText={
              csvUploading
                ? 'Validating CSV…'
                : `${csvFiles.length}/${maxCsvFiles} files uploaded · ${totalCsvRows}/${maxContacts} contacts ready`
            }
            sx={formPageContextFieldSx}
          />
        </Grid>

        {csvInvalid || (touched && csvUploadErrors.length > 0) ? (
          <Grid
            item
            xs={12}
          >
            <Alert severity='error'>
              <Typography
                variant='subtitle2'
                sx={{ mb: 1 }}
              >
                CSV validation failed
              </Typography>
              <Typography
                variant='body2'
                sx={{ mb: 1 }}
              >
                Fix the errors below and upload the CSV file again.
              </Typography>
              <Stack
                component='ul'
                spacing={0.5}
                sx={{ m: 0, pl: 2.5 }}
              >
                {csvUploadErrors.map((err, index) => (
                  <Typography
                    key={`${err.fileName ?? 'file'}-${err.line}-${index}`}
                    component='li'
                    variant='body2'
                  >
                    {err.fileName ? `${err.fileName}: ` : ''}
                    {err.line > 0 ? `Line ${err.line}: ` : ''}
                    {err.message}
                  </Typography>
                ))}
              </Stack>
            </Alert>
          </Grid>
        ) : null}

        {csvValid ? (
          <Grid
            item
            xs={12}
          >
            <Alert severity='success'>
              {totalCsvRows} valid contact{totalCsvRows === 1 ? '' : 's'} from {csvFiles.length} CSV
              file{csvFiles.length === 1 ? '' : 's'} ready to import on save. Backend will dial in
              batches of {batchSize}.
            </Alert>
          </Grid>
        ) : null}
      </Grid>

      <CampaignCsvMappingModal
        open={mappingModalState.open}
        fileName={mappingModalState.file?.name ?? ''}
        parsedData={mappingModalState.parsedData}
        onClose={closeMappingModal}
        onConfirm={handleConfirmMapping}
      />
    </FormPageSimpleFormLayout>
  );
};
