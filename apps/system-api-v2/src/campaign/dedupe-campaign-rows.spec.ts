import { dedupeCampaignRowsByMobile } from './dedupe-campaign-rows';

describe('dedupeCampaignRowsByMobile', () => {
  it('keeps the last row for a duplicate mobile', () => {
    const rows = [
      { mobile: '+14155550101', custName: 'First', agentName: 'A', intro: 'one' },
      { mobile: '+14155550102', custName: 'Unique', agentName: 'B', intro: 'two' },
      { mobile: '+14155550101', custName: 'Last', agentName: 'C', intro: 'three' },
    ];

    expect(dedupeCampaignRowsByMobile(rows)).toEqual([
      { mobile: '+14155550101', custName: 'Last', agentName: 'C', intro: 'three' },
      { mobile: '+14155550102', custName: 'Unique', agentName: 'B', intro: 'two' },
    ]);
  });

  it('trims mobile before comparing duplicates', () => {
    const rows = [
      { mobile: ' +14155550101 ', custName: 'Old', agentName: '', intro: '' },
      { mobile: '+14155550101', custName: 'New', agentName: '', intro: '' },
    ];

    expect(dedupeCampaignRowsByMobile(rows)).toEqual([
      { mobile: '+14155550101', custName: 'New', agentName: '', intro: '' },
    ]);
  });
});
