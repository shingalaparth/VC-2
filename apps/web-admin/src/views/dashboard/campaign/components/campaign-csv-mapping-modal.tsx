import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Term } from 'src/components/term/term';
import {
  autoDetectColumnMapping,
  type CsvColumnMapping,
  type CsvParsedData,
} from '../shared/campaign-csv-mapper';

interface CampaignCsvMappingModalProps {
  open: boolean;
  fileName: string;
  parsedData: CsvParsedData | null;
  onClose: () => void;
  onConfirm: (mapping: CsvColumnMapping) => void;
}

export const CampaignCsvMappingModal: React.FC<CampaignCsvMappingModalProps> = ({
  open,
  fileName,
  parsedData,
  onClose,
  onConfirm,
}) => {
  const [mapping, setMapping] = useState<CsvColumnMapping>({
    mobileColumn: '',
    custNameColumn: '',
    agentNameColumn: '',
  });

  useEffect(() => {
    if (parsedData && parsedData.headers.length > 0) {
      const detected = autoDetectColumnMapping(parsedData.headers);
      setMapping(detected);
    }
  }, [parsedData]);

  if (!parsedData) {
    return null;
  }

  const handleApply = () => {
    if (!mapping.mobileColumn) {
      return;
    }
    onConfirm(mapping);
  };

  const headers = parsedData.headers;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Stack
          direction='row'
          alignItems='center'
          justifyContent='space-between'
          flexWrap='wrap'
          gap={1}
        >
          <Typography
            variant='h6'
            fontWeight={600}
          >
            <Term>Map CSV Columns</Term>
          </Typography>
          <Stack
            direction='row'
            spacing={1}
          >
            <Chip
              label={fileName}
              size='small'
              variant='soft'
              color='primary'
            />
            <Chip
              label={`${parsedData.rows.length} rows`}
              size='small'
              variant='outlined'
            />
          </Stack>
        </Stack>
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{ mt: 0.5 }}
        >
          <Term>
            Match your uploaded CSV columns to the required campaign attributes. We auto-detected
            best matches below.
          </Term>
        </Typography>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {/* Column Mapping Selectors */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: 1.5,
              bgcolor: (theme) => theme.palette.background.neutral,
              border: (theme) => `1px solid ${theme.palette.divider}`,
            }}
          >
            <Typography
              variant='subtitle2'
              fontWeight={600}
              sx={{ mb: 2 }}
            >
              <Term>Target Field Assignments</Term>
            </Typography>

            <Grid
              container
              spacing={2}
            >
              {/* 1. Mobile Number (Required) */}
              <Grid
                item
                xs={12}
                md={4}
              >
                <FormControl
                  fullWidth
                  required
                  size='small'
                >
                  <InputLabel shrink>
                    <Term>Mobile Number (Required)</Term>
                  </InputLabel>
                  <Select
                    label='Mobile Number (Required)'
                    value={mapping.mobileColumn}
                    onChange={(e) =>
                      setMapping((prev) => ({ ...prev, mobileColumn: e.target.value }))
                    }
                    displayEmpty
                  >
                    <MenuItem
                      value=''
                      disabled
                    >
                      <em>
                        <Term>Select column</Term>
                      </em>
                    </MenuItem>
                    {headers.map((h) => (
                      <MenuItem
                        key={h}
                        value={h}
                      >
                        {h}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* 2. Customer Name (Optional) */}
              <Grid
                item
                xs={12}
                md={4}
              >
                <FormControl
                  fullWidth
                  size='small'
                >
                  <InputLabel shrink>
                    <Term>Customer Name (Optional)</Term>
                  </InputLabel>
                  <Select
                    label='Customer Name (Optional)'
                    value={mapping.custNameColumn}
                    onChange={(e) =>
                      setMapping((prev) => ({ ...prev, custNameColumn: e.target.value }))
                    }
                    displayEmpty
                  >
                    <MenuItem value=''>
                      <em>
                        <Term>(None / Skip)</Term>
                      </em>
                    </MenuItem>
                    {headers.map((h) => (
                      <MenuItem
                        key={h}
                        value={h}
                      >
                        {h}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* 3. Agent Name (Optional) */}
              <Grid
                item
                xs={12}
                md={4}
              >
                <FormControl
                  fullWidth
                  size='small'
                >
                  <InputLabel shrink>
                    <Term>Agent Name (Optional)</Term>
                  </InputLabel>
                  <Select
                    label='Agent Name (Optional)'
                    value={mapping.agentNameColumn}
                    onChange={(e) =>
                      setMapping((prev) => ({ ...prev, agentNameColumn: e.target.value }))
                    }
                    displayEmpty
                  >
                    <MenuItem value=''>
                      <em>
                        <Term>(None / Skip)</Term>
                      </em>
                    </MenuItem>
                    {headers.map((h) => (
                      <MenuItem
                        key={h}
                        value={h}
                      >
                        {h}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>

          {/* Sample Rows Preview */}
          {parsedData.sampleRows.length > 0 && (
            <Box>
              <Typography
                variant='subtitle2'
                fontWeight={600}
                sx={{ mb: 1 }}
              >
                <Term>{`Data Preview (First ${parsedData.sampleRows.length} Rows)`}</Term>
              </Typography>
              <TableContainer
                sx={{
                  maxHeight: 220,
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  borderRadius: 1,
                }}
              >
                <Table
                  size='small'
                  stickyHeader
                >
                  <TableHead>
                    <TableRow>
                      {headers.map((h) => {
                        let badgeColor: 'primary' | 'secondary' | 'info' | undefined;
                        let badgeLabel = '';
                        if (h === mapping.mobileColumn) {
                          badgeColor = 'primary';
                          badgeLabel = 'Mobile';
                        } else if (h === mapping.custNameColumn) {
                          badgeColor = 'secondary';
                          badgeLabel = 'Customer Name';
                        } else if (h === mapping.agentNameColumn) {
                          badgeColor = 'info';
                          badgeLabel = 'Agent Name';
                        }

                        return (
                          <TableCell
                            key={h}
                            sx={{
                              whiteSpace: 'nowrap',
                              fontWeight: 600,
                              bgcolor: 'background.neutral',
                            }}
                          >
                            <Stack
                              direction='row'
                              alignItems='center'
                              spacing={1}
                            >
                              <span>{h}</span>
                              {badgeLabel && (
                                <Chip
                                  label={badgeLabel}
                                  size='small'
                                  color={badgeColor}
                                  sx={{ height: 18, fontSize: '0.65rem' }}
                                />
                              )}
                            </Stack>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {parsedData.sampleRows.map((row, rIdx) => (
                      <TableRow
                        key={rIdx}
                        hover
                      >
                        {headers.map((_, cIdx) => (
                          <TableCell
                            key={cIdx}
                            sx={{
                              whiteSpace: 'nowrap',
                              maxWidth: 160,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {row[cIdx] || '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={onClose}
          color='inherit'
        >
          <Term>Cancel</Term>
        </Button>
        <Button
          onClick={handleApply}
          variant='contained'
          color='primary'
          disabled={!mapping.mobileColumn}
        >
          <Term>Apply & Import</Term>
        </Button>
      </DialogActions>
    </Dialog>
  );
};
