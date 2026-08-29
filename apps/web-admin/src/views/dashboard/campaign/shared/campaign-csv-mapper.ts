import { isValidPhoneNumber } from 'react-phone-number-input/input';
import { parseCsvLine } from 'src/utils/outbound-call-csv';
import type {
  CampaignCsvLineError,
  CampaignCsvRow,
  CampaignCsvValidationResult,
} from './validate-campaign-csv';

export interface CsvParsedData {
  headers: string[];
  rows: string[][];
  hasHeader: boolean;
  sampleRows: string[][];
}

export interface CsvColumnMapping {
  mobileColumn: string;
  custNameColumn: string;
  agentNameColumn: string;
}

/**
 * Parses raw CSV content into structured headers and rows.
 * Automatically checks if the first line is a header.
 */
export function parseCsvContent(content: string): CsvParsedData {
  const lines = content.split(/\r?\n/).filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [], hasHeader: false, sampleRows: [] };
  }

  const rawParsed = lines.map((line) => parseCsvLine(line.trim()));

  const firstRow = rawParsed[0] || [];
  const maxColumns = Math.max(...rawParsed.map((r) => r.length), 1);

  // Check if first line is likely a header (e.g. contains "phone", "mobile", "name", or non-number in first col)
  const firstColValue = (firstRow[0] || '').trim().toLowerCase();
  const isFirstColPhone =
    isValidPhoneNumber(firstColValue) ||
    /^\+?\d{7,15}$/.test(firstColValue.replace(/[\s()-]/g, ''));
  const hasNamedHeader = firstRow.some((col) =>
    /phone|mobile|cell|contact|tel|name|cust|agent|email|id|account/i.test(col)
  );

  const hasHeader =
    hasNamedHeader ||
    (!isFirstColPhone &&
      firstColValue.length > 0 &&
      isNaN(Number(firstColValue.replace(/[+\s()-]/g, ''))));

  let headers: string[] = [];
  let rows: string[][] = [];

  if (hasHeader) {
    headers = firstRow.map((h, i) => h.trim() || `Column ${i + 1}`);
    rows = rawParsed.slice(1);
  } else {
    headers = Array.from({ length: maxColumns }, (_, i) => `Column ${i + 1}`);
    rows = rawParsed;
  }

  // Ensure unique header names
  const uniqueHeaders: string[] = [];
  const seen: Record<string, number> = {};
  headers.forEach((h) => {
    if (seen[h]) {
      seen[h] += 1;
      uniqueHeaders.push(`${h} (${seen[h]})`);
    } else {
      seen[h] = 1;
      uniqueHeaders.push(h);
    }
  });

  return {
    headers: uniqueHeaders,
    rows,
    hasHeader,
    sampleRows: rows.slice(0, 5),
  };
}

/**
 * Suggests default column mappings based on common header names.
 */
export function autoDetectColumnMapping(headers: string[]): CsvColumnMapping {
  let mobileColumn = '';
  let custNameColumn = '';
  let agentNameColumn = '';

  const lowerHeaders = headers.map((h) => h.toLowerCase());

  // 1. Detect Mobile Column
  const mobileKeywords = ['mobile', 'phone', 'cell', 'contact', 'telephone', 'tel', 'number'];
  for (let i = 0; i < headers.length; i++) {
    const h = lowerHeaders[i] ?? '';
    const original = headers[i] ?? '';
    if (mobileKeywords.some((k) => h.includes(k))) {
      mobileColumn = original;
      break;
    }
  }
  if (!mobileColumn && headers.length > 0) {
    mobileColumn = headers[0] ?? ''; // fallback to column 1
  }

  // 2. Detect Customer Name Column
  const custKeywords = [
    'cust_name',
    'customer',
    'cust',
    'first_name',
    'fullname',
    'full_name',
    'client',
    'name',
  ];
  for (let i = 0; i < headers.length; i++) {
    const h = lowerHeaders[i] ?? '';
    const original = headers[i] ?? '';
    if (original !== mobileColumn && custKeywords.some((k) => h.includes(k))) {
      custNameColumn = original;
      break;
    }
  }

  // 3. Detect Agent Name Column
  const agentKeywords = ['agent_name', 'agent', 'rep', 'caller', 'assigned'];
  for (let i = 0; i < headers.length; i++) {
    const h = lowerHeaders[i] ?? '';
    const original = headers[i] ?? '';
    if (
      original !== mobileColumn &&
      original !== custNameColumn &&
      agentKeywords.some((k) => h.includes(k))
    ) {
      agentNameColumn = original;
      break;
    }
  }

  return {
    mobileColumn,
    custNameColumn,
    agentNameColumn,
  };
}

/**
 * Extracts mapped columns from parsed rows and validates mobile numbers.
 */
export function extractMappedCampaignRows(
  parsedData: CsvParsedData,
  mapping: CsvColumnMapping,
  fileName?: string
): CampaignCsvValidationResult {
  const validRows: CampaignCsvRow[] = [];
  const errors: CampaignCsvLineError[] = [];

  const mobileIndex = parsedData.headers.indexOf(mapping.mobileColumn);
  const custNameIndex = mapping.custNameColumn
    ? parsedData.headers.indexOf(mapping.custNameColumn)
    : -1;
  const agentNameIndex = mapping.agentNameColumn
    ? parsedData.headers.indexOf(mapping.agentNameColumn)
    : -1;

  if (mobileIndex === -1) {
    return {
      validRows: [],
      errors: [
        {
          line: 0,
          fileName,
          message: 'Please select a valid column for Mobile Number.',
        },
      ],
    };
  }

  const offset = parsedData.hasHeader ? 2 : 1;

  parsedData.rows.forEach((row, index) => {
    const lineNumber = index + offset;
    const mobileRaw = (row[mobileIndex] ?? '').trim();

    if (!mobileRaw) {
      return; // skip empty line
    }

    if (mobileRaw.toLowerCase() === 'mobile' || mobileRaw.toLowerCase() === 'phone') {
      return; // skip accidental repeated header
    }

    // Format check
    if (!isValidPhoneNumber(mobileRaw)) {
      errors.push({
        line: lineNumber,
        fileName,
        message: `Invalid mobile number "${mobileRaw}". Use international format, e.g. +14155552671.`,
      });
      return;
    }

    const custName = custNameIndex >= 0 ? (row[custNameIndex] ?? '').trim() : '';
    const agentName = agentNameIndex >= 0 ? (row[agentNameIndex] ?? '').trim() : '';

    validRows.push({
      mobile: mobileRaw,
      custName,
      agentName,
    });
  });

  if (validRows.length === 0 && errors.length === 0) {
    errors.push({
      line: 0,
      fileName,
      message: fileName
        ? 'CSV file is empty or has no valid rows.'
        : 'Enter at least one CSV row with a valid mobile number.',
    });
  }

  return { validRows, errors };
}
