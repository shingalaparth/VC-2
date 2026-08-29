import { isValidPhoneNumber } from 'react-phone-number-input/input';

import { parseCsvLine } from 'src/utils/outbound-call-csv';

export type CampaignCsvLineError = {
  line: number;
  message: string;
  fileName?: string;
};

/** One parsed campaign CSV row — intro is injected from the selected agent on save, not from CSV. */
export type CampaignCsvRow = {
  mobile: string;
  custName: string;
  agentName: string;
};

export type CampaignCsvValidationResult = {
  validRows: CampaignCsvRow[];
  errors: CampaignCsvLineError[];
};

/**
 * Build a row from parsed CSV fields (`mobile,cust_name,agent_name`). Only mobile is required.
 * Extra columns (e.g. legacy intro text) are ignored.
 */
export function buildCampaignCsvRow(parts: string[]): CampaignCsvRow | null {
  const mobile = (parts[0] ?? '').trim();

  if (!mobile) {
    return null;
  }

  return {
    mobile,
    custName: (parts[1] ?? '').trim(),
    agentName: (parts[2] ?? '').trim(),
  };
}

/** Campaign CSV format: mobile,cust_name,agent_name (intro comes from the selected agent). */
export function validateCampaignCsvInput(
  input: string,
  fileName?: string
): CampaignCsvValidationResult {
  const validRows: CampaignCsvRow[] = [];
  const errors: CampaignCsvLineError[] = [];

  input.split(/\r?\n/).forEach((raw, index) => {
    const lineNumber = index + 1;
    const trimmed = raw.trim();

    if (!trimmed) {
      return;
    }

    const parts = parseCsvLine(trimmed);
    const mobile = parts[0]?.trim() ?? '';

    if (mobile.toLowerCase() === 'mobile') {
      return;
    }

    if (!mobile) {
      errors.push({
        line: lineNumber,
        fileName,
        message: 'Mobile number is required in the first column.',
      });

      return;
    }

    if (!isValidPhoneNumber(mobile)) {
      errors.push({
        line: lineNumber,
        fileName,
        message: `Invalid mobile number "${mobile}". Use international format, e.g. +14155552671.`,
      });

      return;
    }

    const row = buildCampaignCsvRow(parts);

    if (!row) {
      errors.push({
        line: lineNumber,
        fileName,
        message: 'Invalid row. Expected: mobile,cust_name,agent_name',
      });

      return;
    }

    validRows.push(row);
  });

  if (validRows.length === 0 && errors.length === 0) {
    errors.push({
      line: 0,
      fileName,
      message: fileName
        ? 'CSV file is empty or has no valid rows.'
        : 'Enter at least one CSV row with a mobile number.',
    });
  }

  return { validRows, errors };
}
