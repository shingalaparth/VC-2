import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useToast } from '@repo/ui';
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FormPage,
  FormPageHeading,
  FormPageSurface,
  FormPageFormActionsBar,
  FormPageSubmitButton,
  FormPageSurfaceHeader,
  formPageContextFieldSx,
  formPageFormBodySx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import type { CallModel } from 'src/models';
import { useCall, useGetAllAgentsQuery, useGetAllDirectInwardDialingQuery } from 'src/queries';
import { useParams } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { CallService } from 'src/services';
import type { OutboundCsvRow } from 'src/utils/outbound-call-csv';
import { parseOutboundCsvInput } from 'src/utils/outbound-call-csv';

/** Maps CSV row → API body; trims optional fields so whitespace-only cells omit keys (matches backend trim). */
function buildOutboundCallPayload(fromNumber: string, entry: OutboundCsvRow): CallModel {
  const toNumber = entry.mobile.trim();
  const custName = entry.custName.trim();
  const agentName = entry.agentName.trim();
  const intro = entry.intro.trim();
  return {
    fromNumber: fromNumber.trim(),
    toNumber,
    ...(custName && { custName }),
    ...(agentName && { agentName }),
    ...(intro && { intro }),
  };
}

export const InitiateCallView = () => {
  const navigate = useNavigate();
  const { agentId: id } = useParams();
  const { addToast } = useToast();
  const [linesInput, setLinesInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: agents } = useGetAllAgentsQuery();
  const { mutateAsync: initiateCall } = useCall();
  const { data: dids } = useGetAllDirectInwardDialingQuery();

  const agent = agents?.find((a) => a.id === id);

  const didNumber = useMemo(() => {
    if (!agent || !agent.didId || !dids) {
      return null;
    }

    const did = dids.find((d) => d.id === agent.didId);

    return did?.didNumber || null;
  }, [agent, dids]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const entries = parseOutboundCsvInput(linesInput);

    if (entries.length === 0) {
      setError(
        'Enter at least one line with a mobile number. Format: mobile,cust_name,agent_name,intro (only mobile is required).'
      );

      return;
    }

    if (!didNumber) {
      setError('This agent does not have a valid DID assigned.');

      return;
    }

    const fromNumber = didNumber;
    setLoading(true);
    setError(null);

    try {
      if (entries.length === 1) {
        const single = entries[0];
        if (single) await initiateCall(buildOutboundCallPayload(fromNumber, single));
      } else {
        const results = await Promise.allSettled(
          entries.map((entry) => CallService.callAgent(buildOutboundCallPayload(fromNumber, entry)))
        );
        const succeeded = results.filter((r) => r.status === 'fulfilled').length;
        const failed = results.filter((r) => r.status === 'rejected').length;
        if (failed === 0) {
          addToast({
            message: `Initiated ${succeeded} call${succeeded === 1 ? '' : 's'} successfully.`,
            variant: 'success',
          });
        } else {
          addToast({
            message: `${succeeded} initiated, ${failed} failed.`,
            variant: failed === entries.length ? 'error' : 'warning',
          });
          const reasons = results
            .map((r, i) => {
              const entry = entries[i];
              return r.status === 'rejected' && entry
                ? `${entry.mobile}: ${(r.reason as Error)?.message ?? r.reason}`
                : null;
            })
            .filter(Boolean);
          setError(reasons.length > 0 ? reasons.join('; ') : null);
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err?.message || 'Failed to initiate call');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormPage>
      <FormPageHeading
        title={<Term>initiate outbound call</Term>}
        subtitle={<Term>Place outbound calls using CSV input for this agent.</Term>}
      />

      <FormPageSurface flush>
        <FormPageSurfaceHeader>
          Enter one row per call. Only mobile is required; use quotes if the intro contains commas.
          Tokens: {'{cust_name}'}, {'{agent_name}'}.
        </FormPageSurfaceHeader>

        <Box
          component='form'
          onSubmit={handleSubmit}
          noValidate
          sx={{ ...formPageFormBodySx, pt: 0 }}
        >
          <FormPageFormActionsBar
            start={
              <Button
                onClick={() => navigate(paths.dashboard.agent.list)}
                disabled={loading}
                color='inherit'
              >
                <Term>cancel</Term>
              </Button>
            }
          >
            <FormPageSubmitButton disabled={loading}>
              {loading ? 'Initiating...' : 'Submit'}
            </FormPageSubmitButton>
          </FormPageFormActionsBar>

          <Stack
            spacing={3}
            sx={{ pt: 3 }}
          >
            <TextField
              label='CSV (max 10 lines): mobile,cust_name,agent_name,intro'
              placeholder={`+15551234567, Jane Doe, Alex, Hi {cust_name}, this is {agent_name} calling.\n+15559876543,,,Short intro only.`}
              value={linesInput}
              onChange={(e) => setLinesInput(e.target.value)}
              fullWidth
              required
              multiline
              minRows={6}
              InputLabelProps={{ shrink: true }}
              sx={formPageContextFieldSx}
              helperText='Only mobile is required. Use quotes if intro contains commas.'
            />

            {error && (
              <Typography
                color='error'
                variant='body2'
              >
                {error}
              </Typography>
            )}
          </Stack>
        </Box>
      </FormPageSurface>
    </FormPage>
  );
};
