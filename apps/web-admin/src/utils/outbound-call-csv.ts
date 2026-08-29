export const MAX_OUTBOUND_CSV_LINES = 10;

export type OutboundCsvRow = {
  mobile: string;
  custName: string;
  agentName: string;
  intro: string;
};

/**
 * RFC4180-style single line: commas split fields; double quotes wrap fields; "" → " inside field.
 */
export function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const c = line[i];

    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += c;
    }
  }

  result.push(current.trim());

  return result;
}

/**
 * Build a row from already-parsed CSV fields (`mobile,cust_name,agent_name,intro`). Only mobile is
 * required; others may be empty. Returns null when the first field (mobile) is blank. Splitting this
 * out lets callers that already ran `parseCsvLine` build the row without re-parsing the line.
 */
export function buildOutboundCsvRow(parts: string[]): OutboundCsvRow | null {
  const mobile = (parts[0] ?? '').trim();

  if (!mobile) {
    return null;
  }

  const custName = parts[1] ?? '';
  const agentName = parts[2] ?? '';
  // Extra unquoted commas after the third field are joined back into `intro`.
  const intro = parts.length > 4 ? parts.slice(3).join(',').trim() : parts[3] ?? '';

  return { mobile, custName, agentName, intro };
}

/**
 * `mobile,cust_name,agent_name,intro` — only mobile is required; others may be empty.
 * Extra unquoted commas after the third comma are joined into `intro`.
 */
export function parseOutboundCsvRow(line: string): OutboundCsvRow | null {
  const trimmed = line.trim();

  if (!trimmed) {
    return null;
  }

  return buildOutboundCsvRow(parseCsvLine(trimmed));
}

export function parseOutboundCsvInput(input: string): OutboundCsvRow[] {
  const entries: OutboundCsvRow[] = [];

  for (const raw of input.split(/\r?\n/)) {
    const line = raw.trim();

    if (!line) {
      continue;
    }

    const row = parseOutboundCsvRow(line);

    if (row) {
      entries.push(row);
    }

    if (entries.length >= MAX_OUTBOUND_CSV_LINES) {
      break;
    }
  }

  return entries;
}
