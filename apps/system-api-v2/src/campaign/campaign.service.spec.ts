import { CampaignContactStatus, CampaignStatus } from '@repo/shared';
import { CampaignService } from './campaign.service';
import { ReserveResult } from './campaign-slot-counter';

/**
 * Plain unit tests for the dialer logic — everything it depends on is mocked, so no Mongo or Redis
 * is touched (the suite's global setup still sets them up for other specs). Covers the event-driven
 * behavior: ignoring repeat callbacks, the COMPLETED transition, and the concurrency caps.
 */
describe('CampaignService (dialer logic)', () => {
  const make = () => {
    const campaignStore = {
      findById: jest.fn(),
      create: jest.fn(),
      updateById: jest.fn().mockResolvedValue({ isUpdated: true }),
      markCompletedIfActive: jest.fn().mockResolvedValue(true),
      removeById: jest.fn().mockResolvedValue({ isDeleted: true }),
    };
    const contactService = {
      findByCallId: jest.fn(),
      updateById: jest.fn().mockResolvedValue({ isUpdated: true }),
      countByStatus: jest.fn().mockResolvedValue(0),
      countOpen: jest.fn().mockResolvedValue(0),
      countInFlight: jest.fn().mockResolvedValue(0),
      countInFlightGlobal: jest.fn().mockResolvedValue(0),
      claimNextPending: jest.fn().mockResolvedValue(null),
      deleteByCampaignId: jest.fn().mockResolvedValue(0),
      findCallIdsByCampaignId: jest.fn().mockResolvedValue([]),
      findPaginatedByCampaign: jest.fn().mockResolvedValue([[], 0]),
      bulkCreate: jest.fn().mockResolvedValue(undefined),
    };
    const agentService = { getAgentById: jest.fn() };
    const didService = { findById: jest.fn() };
    const callService = { dialOutbound: jest.fn().mockResolvedValue({ callId: 'c1' }) };
    const configService = {
      campaign: { maxInFlightPerCampaign: 5, maxInFlightGlobal: 50, callTimeoutSec: 900 },
    };
    const queue = {
      enqueueFill: jest.fn().mockResolvedValue(undefined),
      removeFill: jest.fn().mockResolvedValue(undefined),
    };
    const slots = {
      peek: jest.fn().mockResolvedValue(0),
      peekGlobal: jest.fn().mockResolvedValue(0),
      reconcile: jest.fn().mockResolvedValue(undefined),
      reconcileGlobal: jest.fn().mockResolvedValue(undefined),
      reserveWithCaps: jest.fn().mockResolvedValue(ReserveResult.RESERVED),
      releaseBoth: jest.fn().mockResolvedValue(undefined),
      clearCampaign: jest.fn().mockResolvedValue(undefined),
    };
    const dialNumberCache = { get: jest.fn().mockResolvedValue('+15550000000'), set: jest.fn() };
    const recordingService = {
      deleteRecordingsByCallIds: jest
        .fn()
        .mockResolvedValue({ attempted: 0, deleted: 0, errors: 0 }),
      deleteRecordingByCallId: jest.fn().mockResolvedValue(true),
    };

    const service = new CampaignService(
      campaignStore as never,
      contactService as never,
      agentService as never,
      didService as never,
      callService as never,
      configService as never,
      queue as never,
      slots as never,
      dialNumberCache as never,
      recordingService as never
    );

    return {
      service,
      campaignStore,
      contactService,
      agentService,
      callService,
      queue,
      slots,
      recordingService,
    };
  };

  describe('create', () => {
    it('copies the selected agent intro line onto every contact, ignoring row intro', async () => {
      const t = make();
      t.agentService.getAgentById.mockResolvedValue({
        id: 'agent-1',
        agentName: 'Alex',
        introLine: 'Hi {cust_name}, this is {agent_name} from Acme.',
      });
      t.campaignStore.create.mockResolvedValue({ id: 'camp-1', agentId: 'agent-1' });

      await t.service.create({
        name: 'Summer outreach',
        agentId: 'agent-1',
        rows: [
          {
            mobile: '+14155552671',
            custName: 'Jane',
            agentName: 'Alex',
            intro: 'CSV intro should be ignored',
          },
          { mobile: '+14155550101', custName: 'John' },
        ],
      });

      expect(t.contactService.bulkCreate).toHaveBeenCalledWith([
        expect.objectContaining({
          mobile: '+14155552671',
          custName: 'Jane',
          agentName: 'Alex',
          intro: 'Hi {cust_name}, this is {agent_name} from Acme.',
        }),
        expect.objectContaining({
          mobile: '+14155550101',
          custName: 'John',
          agentName: '',
          intro: 'Hi {cust_name}, this is {agent_name} from Acme.',
        }),
      ]);
    });

    it('rejects create when the selected agent has no intro line', async () => {
      const t = make();
      t.agentService.getAgentById.mockResolvedValue({
        id: 'agent-1',
        agentName: 'Alex',
        introLine: '   ',
      });

      await expect(
        t.service.create({
          name: 'Summer outreach',
          agentId: 'agent-1',
          rows: [{ mobile: '+14155552671' }],
        })
      ).rejects.toThrow('no intro line configured');

      expect(t.campaignStore.create).not.toHaveBeenCalled();
      expect(t.contactService.bulkCreate).not.toHaveBeenCalled();
    });
  });

  describe('handleCallStatus', () => {
    it('ignores a duplicate callback for an already-terminal contact', async () => {
      const t = make();
      t.contactService.findByCallId.mockResolvedValue({
        id: 'k1',
        campaignId: 'camp1',
        status: CampaignContactStatus.COMPLETED,
      });

      await t.service.handleCallStatus('call1', { status: 'completed' } as never);

      expect(t.contactService.updateById).not.toHaveBeenCalled();
      expect(t.slots.releaseBoth).not.toHaveBeenCalled();
      expect(t.queue.enqueueFill).not.toHaveBeenCalled();
    });

    it('on a terminal status, releases the slot once and enqueues a fill', async () => {
      const t = make();
      t.contactService.findByCallId.mockResolvedValue({
        id: 'k1',
        campaignId: 'camp1',
        status: CampaignContactStatus.ANSWERED,
      });

      await t.service.handleCallStatus('call1', { status: 'completed', durationSecs: 12 } as never);

      expect(t.contactService.updateById).toHaveBeenCalledTimes(1);
      expect(t.slots.releaseBoth).toHaveBeenCalledTimes(1);
      expect(t.slots.releaseBoth).toHaveBeenCalledWith('camp1');
      expect(t.queue.enqueueFill).toHaveBeenCalledWith('camp1');
    });

    it('on "answered" (non-terminal), does not release or enqueue', async () => {
      const t = make();
      t.contactService.findByCallId.mockResolvedValue({
        id: 'k1',
        campaignId: 'camp1',
        status: CampaignContactStatus.DIALING,
      });

      await t.service.handleCallStatus('call1', { status: 'answered' } as never);

      expect(t.contactService.updateById).toHaveBeenCalledTimes(1);
      expect(t.slots.releaseBoth).not.toHaveBeenCalled();
      expect(t.queue.enqueueFill).not.toHaveBeenCalled();
    });
  });

  describe('fillCampaign', () => {
    const runningCampaign = { id: 'camp1', agentId: 'a1', status: CampaignStatus.RUNNING };

    it('marks the campaign COMPLETED when no contacts remain open', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(runningCampaign);
      t.contactService.countByStatus.mockResolvedValue(0); // no PENDING
      t.contactService.countOpen.mockResolvedValue(0); // nothing in flight

      await t.service.fillCampaign('camp1');

      expect(t.campaignStore.markCompletedIfActive).toHaveBeenCalledWith('camp1');
      expect(t.callService.dialOutbound).not.toHaveBeenCalled();
    });

    it('does not dial when the global cap is reached', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(runningCampaign);
      t.contactService.countByStatus.mockResolvedValue(3); // PENDING exist
      t.slots.reserveWithCaps.mockResolvedValue(ReserveResult.GLOBAL_FULL);

      await t.service.fillCampaign('camp1');

      expect(t.contactService.claimNextPending).not.toHaveBeenCalled();
      expect(t.callService.dialOutbound).not.toHaveBeenCalled();
    });

    it('reserves then claims then dials each free slot, stopping when none are pending', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(runningCampaign);
      t.contactService.countByStatus.mockResolvedValue(2);
      // Two reservations succeed, then the campaign reports full.
      t.slots.reserveWithCaps
        .mockResolvedValueOnce(ReserveResult.RESERVED)
        .mockResolvedValueOnce(ReserveResult.RESERVED)
        .mockResolvedValue(ReserveResult.CAMPAIGN_FULL);
      t.contactService.claimNextPending
        .mockResolvedValueOnce({ id: 'k1', campaignId: 'camp1', mobile: '111' })
        .mockResolvedValueOnce({ id: 'k2', campaignId: 'camp1', mobile: '222' });

      await t.service.fillCampaign('camp1');

      expect(t.callService.dialOutbound).toHaveBeenCalledTimes(2);
      expect(t.slots.releaseBoth).not.toHaveBeenCalled(); // both reservations were used
    });

    it('returns the reserved slot when a reservation finds no pending contact', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(runningCampaign);
      t.contactService.countByStatus.mockResolvedValue(1);
      t.slots.reserveWithCaps.mockResolvedValue(ReserveResult.RESERVED);
      t.contactService.claimNextPending.mockResolvedValue(null); // raced away

      await t.service.fillCampaign('camp1');

      expect(t.slots.releaseBoth).toHaveBeenCalledWith('camp1');
      expect(t.callService.dialOutbound).not.toHaveBeenCalled();
    });

    it('ignores campaigns that are already terminal', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({
        ...runningCampaign,
        status: CampaignStatus.COMPLETED,
      });

      await t.service.fillCampaign('camp1');

      expect(t.contactService.countByStatus).not.toHaveBeenCalled();
      expect(t.callService.dialOutbound).not.toHaveBeenCalled();
    });

    it('skips a manually PAUSED campaign without dialing or changing its status', async () => {
      const t = make();
      // No schedule, so the window is "open" — a paused campaign must still not wake up.
      t.campaignStore.findById.mockResolvedValue({
        ...runningCampaign,
        status: CampaignStatus.PAUSED,
      });

      await t.service.fillCampaign('camp1');

      expect(t.campaignStore.updateById).not.toHaveBeenCalled();
      expect(t.contactService.countByStatus).not.toHaveBeenCalled();
      expect(t.callService.dialOutbound).not.toHaveBeenCalled();
    });

    it('moves a RUNNING campaign to IDLE when outside its daily window', async () => {
      const t = make();
      // 20:00 UTC is past the 17:00 daily close but inside the date range -> window "paused".
      const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(Date.UTC(2026, 5, 15, 20, 0, 0));
      t.campaignStore.findById.mockResolvedValue({
        ...runningCampaign,
        status: CampaignStatus.RUNNING,
        scheduleTimezone: 'UTC',
        scheduleStartDate: '2026-01-01',
        scheduleEndDate: '2026-12-31',
        dailyWindows: [{ startTime: '09:00', endTime: '17:00' }],
      });

      await t.service.fillCampaign('camp1');

      expect(t.campaignStore.updateById).toHaveBeenCalledWith('camp1', {
        status: CampaignStatus.IDLE,
      });
      expect(t.callService.dialOutbound).not.toHaveBeenCalled();
      nowSpy.mockRestore();
    });

    it('wakes an IDLE campaign to RUNNING when the window is open', async () => {
      const t = make();
      // No schedule -> window "open"; an idle campaign resumes before dialing.
      t.campaignStore.findById.mockResolvedValue({
        ...runningCampaign,
        status: CampaignStatus.IDLE,
      });
      t.contactService.countByStatus.mockResolvedValue(0); // nothing pending; stop after waking

      await t.service.fillCampaign('camp1');

      expect(t.campaignStore.updateById).toHaveBeenCalledWith('camp1', {
        status: CampaignStatus.RUNNING,
      });
    });
  });

  describe('pause', () => {
    it('throws when the campaign does not exist', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(null);

      await expect(t.service.pause('missing')).rejects.toThrow('Campaign not found');
      expect(t.campaignStore.updateById).not.toHaveBeenCalled();
    });

    it('throws when the campaign is already paused', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.PAUSED });

      await expect(t.service.pause('camp1')).rejects.toThrow('already paused');
      expect(t.campaignStore.updateById).not.toHaveBeenCalled();
    });

    it('throws when the campaign is in a terminal state', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.COMPLETED });

      await expect(t.service.pause('camp1')).rejects.toThrow('Cannot pause');
      expect(t.campaignStore.updateById).not.toHaveBeenCalled();
    });

    it('sets a RUNNING campaign to PAUSED and leaves live calls/slots untouched', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.RUNNING });

      await t.service.pause('camp1');

      expect(t.campaignStore.updateById).toHaveBeenCalledWith('camp1', {
        status: CampaignStatus.PAUSED,
      });
      expect(t.slots.releaseBoth).not.toHaveBeenCalled();
      expect(t.slots.clearCampaign).not.toHaveBeenCalled();
    });
  });

  describe('resume', () => {
    it('throws when the campaign is not paused', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.RUNNING });

      await expect(t.service.resume('camp1')).rejects.toThrow('Only a paused campaign');
      expect(t.campaignStore.updateById).not.toHaveBeenCalled();
    });

    it('resumes a started campaign to RUNNING and enqueues a fill', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({
        id: 'camp1',
        status: CampaignStatus.PAUSED,
        startedAt: 1700000000000,
      });

      await t.service.resume('camp1');

      expect(t.campaignStore.updateById).toHaveBeenCalledWith('camp1', {
        status: CampaignStatus.RUNNING,
      });
      expect(t.queue.enqueueFill).toHaveBeenCalledWith('camp1');
    });

    it('resumes a never-dialed campaign back to QUEUED so the first dial stamps startedAt', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.PAUSED });

      await t.service.resume('camp1');

      expect(t.campaignStore.updateById).toHaveBeenCalledWith('camp1', {
        status: CampaignStatus.QUEUED,
      });
      expect(t.queue.enqueueFill).toHaveBeenCalledWith('camp1');
    });

    it('marks EXPIRED and does not enqueue when the schedule has already ended', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({
        id: 'camp1',
        status: CampaignStatus.PAUSED,
        startedAt: 1700000000000,
        scheduleTimezone: 'UTC',
        scheduleStartDate: '2020-01-01',
        scheduleEndDate: '2020-12-31',
        dailyWindows: [{ startTime: '09:00', endTime: '17:00' }],
      });

      await t.service.resume('camp1');

      expect(t.campaignStore.updateById).toHaveBeenCalledWith(
        'camp1',
        expect.objectContaining({ status: CampaignStatus.EXPIRED })
      );
      expect(t.queue.enqueueFill).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('throws when the campaign does not exist', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(null);

      await expect(t.service.delete('missing')).rejects.toThrow('Campaign not found');
      expect(t.contactService.deleteByCampaignId).not.toHaveBeenCalled();
      expect(t.campaignStore.removeById).not.toHaveBeenCalled();
    });

    it('removes the fill, deletes contacts, clears counters, and triggers recording deletion', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.RUNNING });
      t.contactService.countInFlight.mockResolvedValue(2); // two live calls being abandoned
      t.contactService.findCallIdsByCampaignId.mockResolvedValue(['call-1', 'call-2']);
      t.contactService.deleteByCampaignId.mockResolvedValue(7);

      const result = await t.service.delete('camp1');

      expect(t.queue.removeFill).toHaveBeenCalledWith('camp1');
      expect(t.contactService.findCallIdsByCampaignId).toHaveBeenCalledWith('camp1');
      expect(t.contactService.deleteByCampaignId).toHaveBeenCalledWith('camp1');
      expect(t.campaignStore.removeById).toHaveBeenCalledWith('camp1');
      // The 2 abandoned in-flight calls are returned to the global counter.
      expect(t.slots.clearCampaign).toHaveBeenCalledWith('camp1', 2);
      expect(t.recordingService.deleteRecordingsByCallIds).toHaveBeenCalledWith([
        'call-1',
        'call-2',
      ]);
      expect(result).toEqual({ isDeleted: true });
    });
  });

  describe('listContacts', () => {
    const query = {
      page: 2,
      limit: 10,
      search: '',
      sortBy: 'createdAt' as const,
      sortOrder: 'DESC' as const,
    };

    it('throws when the campaign does not exist and never reads contacts', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue(null);

      await expect(t.service.listContacts('missing', query)).rejects.toThrow('Campaign not found');
      expect(t.contactService.findPaginatedByCampaign).not.toHaveBeenCalled();
    });

    it('pages with the right skip math and returns the list envelope', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.RUNNING });
      const rows = [{ id: 'k1' }, { id: 'k2' }];
      t.contactService.findPaginatedByCampaign.mockResolvedValue([rows, 42]);

      const result = await t.service.listContacts('camp1', query);

      // skip = (page - 1) * limit = (2 - 1) * 10 = 10; status omitted -> undefined; empty search.
      expect(t.contactService.findPaginatedByCampaign).toHaveBeenCalledWith(
        'camp1',
        10,
        10,
        'createdAt',
        'DESC',
        undefined,
        ''
      );
      expect(result).toEqual({ items: rows, total: 42, page: 2, limit: 10 });
    });

    it('passes a status filter through when provided', async () => {
      const t = make();
      t.campaignStore.findById.mockResolvedValue({ id: 'camp1', status: CampaignStatus.RUNNING });

      await t.service.listContacts('camp1', {
        ...query,
        page: 1,
        status: CampaignContactStatus.COMPLETED,
      });

      expect(t.contactService.findPaginatedByCampaign).toHaveBeenCalledWith(
        'camp1',
        0,
        10,
        'createdAt',
        'DESC',
        CampaignContactStatus.COMPLETED,
        ''
      );
    });
  });
});
