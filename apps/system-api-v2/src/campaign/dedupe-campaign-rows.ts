/** Duplicate mobiles keep the last row; order of first-seen mobiles is preserved. */
export function dedupeCampaignRowsByMobile<T extends { mobile: string }>(rows: T[]): T[] {
  const byMobile = new Map<string, T>();

  for (const row of rows) {
    byMobile.set(row.mobile.trim(), row);
  }

  return [...byMobile.values()];
}
