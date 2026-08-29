export type CampaignStatus =
  | 'queued'
  | 'running'
  | 'idle'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'expired';

export const CAMPAIGN_BATCH_SIZE = 5;

/** Maximum CSV files per campaign create form. */
export const MAX_CAMPAIGN_CSV_FILES = 10;

/** Backend cap on contacts per campaign (`CreateCampaignRequestSchema`). */
export const MAX_CAMPAIGN_CONTACTS = 5000;
