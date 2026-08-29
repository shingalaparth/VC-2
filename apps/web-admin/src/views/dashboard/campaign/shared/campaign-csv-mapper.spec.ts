import {
  parseCsvContent,
  autoDetectColumnMapping,
  extractMappedCampaignRows,
} from './campaign-csv-mapper';

describe('campaign-csv-mapper', () => {
  it('parses CSV with headers correctly', () => {
    const csv =
      'Full Name,Telephone,Rep,Notes\nJohn Doe,+14155552671,Agent Smith,Interested\nJane Smith,+14155552672,Agent Brown,Follow up';
    const parsed = parseCsvContent(csv);

    expect(parsed.hasHeader).toBe(true);
    expect(parsed.headers).toEqual(['Full Name', 'Telephone', 'Rep', 'Notes']);
    expect(parsed.rows.length).toBe(2);
    expect(parsed.sampleRows.length).toBe(2);
  });

  it('auto detects columns matching mobile, customer name, and agent', () => {
    const headers = ['Client Name', 'Cell Phone', 'Assigned Agent', 'City'];
    const detected = autoDetectColumnMapping(headers);

    expect(detected.mobileColumn).toBe('Cell Phone');
    expect(detected.custNameColumn).toBe('Client Name');
    expect(detected.agentNameColumn).toBe('Assigned Agent');
  });

  it('extracts mapped campaign rows accurately with arbitrary column layout', () => {
    const csv =
      'Client Name,Cell Phone,Assigned Agent,City\nAlice,+14155552671,Bob,San Francisco\nCharlie,+14155552672,Dave,New York';
    const parsed = parseCsvContent(csv);
    const mapping = {
      mobileColumn: 'Cell Phone',
      custNameColumn: 'Client Name',
      agentNameColumn: 'Assigned Agent',
    };

    const result = extractMappedCampaignRows(parsed, mapping, 'test.csv');

    expect(result.errors.length).toBe(0);
    expect(result.validRows).toEqual([
      { mobile: '+14155552671', custName: 'Alice', agentName: 'Bob' },
      { mobile: '+14155552672', custName: 'Charlie', agentName: 'Dave' },
    ]);
  });

  it('validates invalid phone numbers and records error lines', () => {
    const csv = 'Phone,Name\n12345,Alice\n+14155552671,Bob';
    const parsed = parseCsvContent(csv);
    const mapping = {
      mobileColumn: 'Phone',
      custNameColumn: 'Name',
      agentNameColumn: '',
    };

    const result = extractMappedCampaignRows(parsed, mapping, 'test.csv');

    expect(result.errors.length).toBe(1);
    expect(result.errors[0]?.line).toBe(2);
    expect(result.validRows.length).toBe(1);
    expect(result.validRows[0]?.mobile).toBe('+14155552671');
  });
});
