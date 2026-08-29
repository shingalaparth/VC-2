export const CAMPAIGN_SAMPLE_CSV_FILENAME = 'campaign-sample.csv';

/** Five example rows matching campaign CSV format: mobile,cust_name,agent_name */
export const CAMPAIGN_SAMPLE_CSV_CONTENT = [
  'mobile,cust_name,agent_name',
  '+14155552671,Jane Doe,Alex',
  '+14155550101,John Smith,Alex',
  '+14155550102,Maria Garcia,Sam',
  '+14155550103,,Sam',
  '+14155550104,Robert Lee,Alex',
].join('\n');

export function downloadCampaignSampleCsv(): void {
  const blob = new Blob([CAMPAIGN_SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = CAMPAIGN_SAMPLE_CSV_FILENAME;
  link.click();
  URL.revokeObjectURL(url);
}
