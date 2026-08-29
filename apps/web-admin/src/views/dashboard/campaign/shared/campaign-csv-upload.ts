import type { CampaignCsvLineError, CampaignCsvRow } from './validate-campaign-csv';
import { validateCampaignCsvInput } from './validate-campaign-csv';

export type CampaignCsvUploadedFile = {
  file: File;
  rows: CampaignCsvRow[];
};

export type CampaignCsvUploadResult = {
  accepted: CampaignCsvUploadedFile[];
  errors: CampaignCsvLineError[];
};

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error(`Failed to read ${file.name}`));
    reader.readAsText(file);
  });
}

export async function validateCampaignCsvFiles(
  files: File[],
  options?: { existingRowCount?: number; maxContacts?: number }
): Promise<CampaignCsvUploadResult> {
  const accepted: CampaignCsvUploadedFile[] = [];
  const errors: CampaignCsvLineError[] = [];
  const existingRowCount = options?.existingRowCount ?? 0;
  const maxContacts = options?.maxContacts ?? Number.POSITIVE_INFINITY;
  let runningRowCount = existingRowCount;

  for (const file of files) {
    const content = await readFileAsText(file);
    const result = validateCampaignCsvInput(content, file.name);

    if (result.errors.length > 0) {
      errors.push(...result.errors);
      continue;
    }

    const nextRowCount = runningRowCount + result.validRows.length;

    if (nextRowCount > maxContacts) {
      errors.push({
        fileName: file.name,
        line: 0,
        message: `Adding this file would exceed the ${maxContacts} contact limit.`,
      });
      continue;
    }

    runningRowCount = nextRowCount;
    accepted.push({ file, rows: result.validRows });
  }

  return { accepted, errors };
}

export function mergeCampaignCsvRows(files: CampaignCsvUploadedFile[]): CampaignCsvRow[] {
  return files.flatMap((entry) => entry.rows);
}

/** On save only: duplicate mobiles keep the last row; order of first-seen mobiles is preserved. */
export function dedupeCampaignRowsByMobile<T extends { mobile: string }>(rows: T[]): T[] {
  const byMobile = new Map<string, T>();

  for (const row of rows) {
    byMobile.set(row.mobile.trim(), row);
  }

  return [...byMobile.values()];
}
