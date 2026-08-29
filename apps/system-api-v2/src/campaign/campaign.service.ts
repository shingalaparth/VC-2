import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  AgentService,
  CampaignContactEntity,
  CampaignContactService,
  CampaignContactStatus,
  CampaignEntity,
  CampaignService as CampaignStore,
  CampaignStatus,
  DidService,
} from '@repo/shared';
import { AgentDialNumberCache } from '../agent/agent-dial-number-cache';
import { CallService } from '../call/call.service';
import { ConfigService } from '../config/config.service';
import { RecordingService } from '../recording/recording.service';
import { CampaignQueueProducer } from './campaign-queue.provider';
import { buildScheduleFields, evaluateDialWindow } from './campaign-schedule';
import { dedupeCampaignRowsByMobile } from './dedupe-campaign-rows';
import { CampaignSlotCounter, ReserveResult } from './campaign-slot-counter';
import { CreateCampaignRequest } from './dto/create-campaign.dto';
import { ListCampaignContactsQuery } from './dto/list-campaign-contacts.dto';
import { ListCampaignsQuery } from './dto/list-campaigns.dto';
import { UpdateCallStatusRequest } from './dto/update-call-status.dto';

/** Statuses where a campaign is still running (not finished yet). */
const ACTIVE_STATUSES: CampaignStatus[] = [
  CampaignStatus.QUEUED,
  CampaignStatus.RUNNING,
  CampaignStatus.IDLE,
  CampaignStatus.PAUSED,
];

/** Statuses from which a user may manually pause a campaign. */
const PAUSABLE_STATUSES: CampaignStatus[] = [
  CampaignStatus.QUEUED,
  CampaignStatus.RUNNING,
  CampaignStatus.IDLE,
];

/** Statuses that mean the call is done — no more updates will come for it. */
const TERMINAL_CONTACT_STATUSES: CampaignContactStatus[] = [
  CampaignContactStatus.COMPLETED,
  CampaignContactStatus.VOICEMAIL,
  CampaignContactStatus.NO_ANSWER,
  CampaignContactStatus.FAILED,
];

@Injectable()
export class CampaignService {
  private readonly logger = new Logger(CampaignService.name);

  constructor(
    private readonly campaignStore: CampaignStore,
    private readonly contactService: CampaignContactService,
    private readonly agentService: AgentService,
    private readonly didService: DidService,
    private readonly callService: CallService,
    private readonly configService: ConfigService,
    private readonly queue: CampaignQueueProducer,
    private readonly slots: CampaignSlotCounter,
    private readonly dialNumberCache: AgentDialNumberCache,
    private readonly recordingService: RecordingService
  ) {}

  async create(request: CreateCampaignRequest): Promise<CampaignEntity> {
    const rows = dedupeCampaignRowsByMobile(request.rows);

    this.logger.log(
      `[create] name="${request.name}" agent=${request.agentId} contacts=${rows.length}`
    );

    // Check the agent exists first, so we don't make a campaign that can never dial.
    const agent = await this.agentService.getAgentById(request.agentId);
    if (!agent) {
      this.logger.warn(`[create] agent not found: ${request.agentId}`);
      throw new NotFoundException(`Agent not found: ${request.agentId}`);
    }

    const introLine = agent.introLine?.trim() ?? '';
    if (!introLine) {
      throw new BadRequestException(
        `Agent "${agent.agentName}" has no intro line configured. Add one before creating a campaign.`
      );
    }

    const campaign = await this.campaignStore.create({
      name: request.name,
      agentId: request.agentId,
      status: CampaignStatus.QUEUED,
      totalCalls: rows.length,
      ...(request.maxConcurrentCalls ? { maxConcurrentCalls: request.maxConcurrentCalls } : {}),
      ...(request.schedule ? buildScheduleFields(request.schedule) : {}),
    });

    try {
      await this.contactService.bulkCreate(
        rows.map((row) => ({
          campaignId: campaign.id,
          mobile: row.mobile,
          custName: row.custName ?? '',
          agentName: row.agentName ?? '',
          intro: introLine,
          status: CampaignContactStatus.PENDING,
          attempts: 0,
        }))
      );
    } catch (error) {
      // Contacts failed to save, so the campaign would be empty — undo it.
      this.logger.error(
        `[campaign=${campaign.id}] contact insert failed, rolling back campaign: ${this.errorMessage(error)}`
      );
      const removed = await this.contactService.deleteByCampaignId(campaign.id);
      this.logger.warn(`[campaign=${campaign.id}] rollback removed ${removed} leftover contact(s)`);
      await this.campaignStore.removeById(campaign.id);
      throw error;
    }

    this.logger.log(`[campaign=${campaign.id}] created status=QUEUED contacts=${rows.length}`);

    // Start dialing now through the queue. The backstop is only a backup.
    await this.queue.enqueueFill(campaign.id);
    this.logger.log(`[campaign=${campaign.id}] first fill enqueued`);
    return campaign;
  }

  async findAll(query: ListCampaignsQuery): Promise<{
    items: CampaignEntity[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page, limit, sortBy, sortOrder, search } = query;

    const [items, total] = await this.campaignStore.findPaginated(
      (page - 1) * limit,
      limit,
      sortBy,
      sortOrder,
      search
    );

    return { items, total, page, limit };
  }

  async findById(id: string): Promise<CampaignEntity> {
    const campaign = await this.campaignStore.findById(id);
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    return campaign;
  }

  /**
   * One campaign's contacts, paged and sorted, optionally filtered to a single status. Checks the
   * campaign exists first (404 for an unknown id) before reading its contacts. Same envelope shape
   * as {@link findAll}.
   */
  async listContacts(
    campaignId: string,
    query: ListCampaignContactsQuery
  ): Promise<{
    items: CampaignContactEntity[];
    total: number;
    page: number;
    limit: number;
  }> {
    await this.findById(campaignId);

    const { page, limit, sortBy, sortOrder, status, search } = query;
    const [items, total] = await this.contactService.findPaginatedByCampaign(
      campaignId,
      (page - 1) * limit,
      limit,
      sortBy,
      sortOrder,
      status,
      search
    );

    return { items, total, page, limit };
  }

  /**
   * Delete a campaign and everything tied to it: its contacts, its Redis counters, and any waiting
   * fill job. Works in any state. If calls are still live, we just drop them — pipecat's later
   * updates do nothing because the contact is gone — so we hand those live slots back to the global
   * counter here. Otherwise that global headroom stays stuck until the counter expires.
   */
  async delete(id: string): Promise<{ isDeleted: boolean }> {
    this.logger.log(`[campaign=${id}] delete requested`);
    const campaign = await this.campaignStore.findById(id);
    if (!campaign) {
      this.logger.warn(`[campaign=${id}] delete skipped: not found`);
      throw new NotFoundException('Campaign not found');
    }

    // Count live calls before removing contacts, so we can fix the global counter after.
    const inFlight = await this.contactService.countInFlight(id);

    // Remove the waiting fill first, so the worker doesn't pick up a campaign that's about to vanish.
    await this.queue.removeFill(id);

    // Collect all callIds for this campaign before deleting contact records
    const callIds = await this.contactService.findCallIdsByCampaignId(id);

    const removedContacts = await this.contactService.deleteByCampaignId(id);
    const { isDeleted } = await this.campaignStore.removeById(id);

    // Drop the per-campaign counter and give the abandoned slots back to the global cap.
    await this.slots.clearCampaign(id, inFlight);

    // Asynchronously delete recordings without blocking the delete response
    if (callIds.length > 0) {
      this.recordingService
        .deleteRecordingsByCallIds(callIds)
        .then((res) => {
          this.logger.log(
            `[campaign=${id}] recordings deleted (attempted=${res.attempted}, deleted=${res.deleted}, errors=${res.errors})`
          );
        })
        .catch((err) => {
          this.logger.error(
            `[campaign=${id}] failed to delete recordings: ${err instanceof Error ? err.message : String(err)}`
          );
        });
    }

    this.logger.log(
      `[campaign=${id}] deleted (contacts=${removedContacts}, inFlight=${inFlight} released, recordingsQueued=${callIds.length})`
    );

    return { isDeleted };
  }

  /**
   * Manually pause a campaign (user action). Sets PAUSED, which is sticky: the dialer skips it and
   * never auto-resumes it, regardless of the daily calling window — only {@link resume} clears it.
   * Live calls are left to finish on their own; as each ends it frees its slot and enqueues a fill
   * that simply hits the PAUSED short-circuit, so no new contacts are dialed. Already-paused or
   * finished campaigns can't be paused again.
   */
  async pause(id: string): Promise<CampaignEntity> {
    const campaign = await this.campaignStore.findById(id);
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    if (campaign.status === CampaignStatus.PAUSED) {
      throw new BadRequestException('Campaign is already paused');
    }
    if (!PAUSABLE_STATUSES.includes(campaign.status)) {
      throw new BadRequestException(`Cannot pause a ${campaign.status.toLowerCase()} campaign`);
    }

    const { updatedModel } = await this.campaignStore.updateById(id, {
      status: CampaignStatus.PAUSED,
    });
    this.logger.log(`[campaign=${id}] manually paused (was ${campaign.status})`);
    return updatedModel ?? campaign;
  }

  /**
   * Manually resume a paused campaign (user action). Re-checks the dial schedule so we land in the
   * right state: EXPIRED if the schedule is already over, IDLE if we're outside today's window or
   * before the start, otherwise back to active (RUNNING, or QUEUED if it never dialed so the
   * first-dial path still stamps startedAt). Then enqueues a fill so the worker re-engages at once.
   */
  async resume(id: string): Promise<CampaignEntity> {
    const campaign = await this.campaignStore.findById(id);
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    if (campaign.status !== CampaignStatus.PAUSED) {
      throw new BadRequestException('Only a paused campaign can be resumed');
    }

    const windowState = evaluateDialWindow(campaign);

    if (windowState === 'expired') {
      const { updatedModel } = await this.campaignStore.updateById(id, {
        status: CampaignStatus.EXPIRED,
        endedAt: Date.now(),
      });
      this.logger.log(`[campaign=${id}] resume requested but schedule ended -> EXPIRED`);
      return updatedModel ?? campaign;
    }

    let nextStatus: CampaignStatus;
    if (windowState === 'open' || windowState === 'none') {
      nextStatus = campaign.startedAt ? CampaignStatus.RUNNING : CampaignStatus.QUEUED;
    } else {
      // 'paused' (outside today's hours) or 'before' (not started yet): wait for the window.
      nextStatus = CampaignStatus.IDLE;
    }

    const { updatedModel } = await this.campaignStore.updateById(id, { status: nextStatus });
    await this.queue.enqueueFill(id);
    this.logger.log(`[campaign=${id}] manually resumed -> ${nextStatus} (window=${windowState})`);
    return updatedModel ?? campaign;
  }

  /** How many contacts sit in each status for one campaign (the counts shown on the detail page). */
  statusCounts(campaignId: string): Promise<Record<string, number>> {
    return this.contactService.statusCounts(campaignId);
  }

  /** Quick dialer health: live calls across all campaigns + queue depth by state. */
  async getStats(): Promise<{ globalInFlight: number | null; queue: Record<string, number> }> {
    const [globalInFlight, queue] = await Promise.all([
      this.slots.peekGlobal(),
      this.queue.getJobCounts(),
    ]);
    return { globalInFlight, queue };
  }

  /**
   * Pipecat calls this to tell us how a call went.
   * 'answered' just moves DIALING -> ANSWERED (call still going). 'completed' / 'voicemail' /
   * 'no_answer' / 'failed' mean the call is over, so we free the slot and queue a fill to dial the
   * next contact right away. Safe to call twice: if the contact is already done we ignore it, so a
   * slot is never freed twice.
   */
  async handleCallStatus(callId: string, update: UpdateCallStatusRequest): Promise<void> {
    this.logger.debug(`[callback] callId=${callId} status=${update.status}`);
    const contact = await this.contactService.findByCallId(callId);
    if (!contact) {
      // Not a campaign call (single / inbound), so nothing to do here.
      this.logger.debug(`[callback] callId=${callId} not a campaign call; ignoring`);
      return;
    }

    if (TERMINAL_CONTACT_STATUSES.includes(contact.status)) {
      // Pipecat sent the same update again for a call we already closed — ignore the repeat.
      this.logger.debug(
        `[callback] callId=${callId} contact=${contact.id} already ${contact.status}; ignoring repeat`
      );
      return;
    }

    const now = Date.now();
    const patch: Partial<CampaignContactEntity> = {};
    let terminal = false;

    switch (update.status) {
      case 'answered':
        patch.status = CampaignContactStatus.ANSWERED;
        break;
      case 'completed':
        patch.status = CampaignContactStatus.COMPLETED;
        patch.endedAt = now;
        patch.durationSecs = update.durationSecs ?? 0;
        terminal = true;
        break;
      case 'voicemail':
        patch.status = CampaignContactStatus.VOICEMAIL;
        patch.endedAt = now;
        patch.durationSecs = update.durationSecs ?? 0;
        terminal = true;
        break;
      case 'no_answer':
        patch.status = CampaignContactStatus.NO_ANSWER;
        patch.endedAt = now;
        patch.lastError = update.reason ?? null;
        terminal = true;
        break;
      case 'failed':
        patch.status = CampaignContactStatus.FAILED;
        patch.endedAt = now;
        patch.lastError = update.reason ?? null;
        terminal = true;
        break;
    }

    await this.contactService.updateById(contact.id, patch);
    this.logger.log(
      `[campaign=${contact.campaignId} contact=${contact.id}] status '${update.status}' -> ${patch.status}`
    );

    // Call is over: free the slot and queue a fill so the next contact dials now.
    if (terminal) {
      await this.slots.releaseBoth(contact.campaignId);
      await this.queue.enqueueFill(contact.campaignId);
      this.logger.log(
        `[campaign=${contact.campaignId} contact=${contact.id}] slot freed + fill enqueued`
      );
    }
  }

  /**
   * Safety net that runs on a timer (the BullMQ backstop job). Most dialing happens on its own —
   * a finished call queues the next one — so this just catches what slipped through: it clears
   * calls stuck past the timeout, rebuilds the Redis counters from the DB, then walks every active
   * campaign to sweep finished ones and queue a fill for any slot whose wake-up was lost.
   */
  async processBackstop(): Promise<void> {
    this.logger.log('[backstop] tick start');

    try {
      await this.reapStuckCalls();
    } catch (error) {
      this.logger.error(`[backstop] stuck-call reap failed: ${this.errorMessage(error)}`);
    }

    try {
      await this.slots.reconcileGlobal(await this.contactService.countInFlightGlobal());
    } catch (error) {
      this.logger.error(`[backstop] global counter reconcile failed: ${this.errorMessage(error)}`);
    }

    const campaigns = await this.campaignStore.findActive();
    this.logger.log(`[backstop] ${campaigns.length} active campaign(s) to process`);
    for (const campaign of campaigns) {
      try {
        await this.slots.reconcile(
          campaign.id,
          await this.contactService.countInFlight(campaign.id)
        );
        await this.completeIfDone(campaign.id);
        await this.queue.enqueueFill(campaign.id);
      } catch (error) {
        this.logger.error(`[campaign=${campaign.id}] backstop failed: ${this.errorMessage(error)}`);
      }
    }

    // One quick metrics line (no metrics backend yet): live calls + queue depth by state.
    try {
      const stats = await this.getStats();
      this.logger.log(
        `[backstop] metrics globalInFlight=${stats.globalInFlight ?? 'unknown'} ` +
          `activeCampaigns=${campaigns.length} queue=${JSON.stringify(stats.queue)}`
      );
    } catch {
      // metrics are best-effort
    }
    this.logger.log('[backstop] tick done');
  }

  /**
   * Handles calls whose "call done" update never arrived. Any contact stuck dialing past the
   * timeout is marked NO_ANSWER and its slot freed.
   */
  async reapStuckCalls(): Promise<void> {
    const cutoff = Date.now() - this.configService.campaign.callTimeoutSec * 1000;
    const stuck = await this.contactService.findStuck(cutoff);
    if (stuck.length === 0) return;

    this.logger.warn(`[backstop] reaping ${stuck.length} stuck call(s) past timeout`);
    for (const contact of stuck) {
      await this.contactService.updateById(contact.id, {
        status: CampaignContactStatus.NO_ANSWER,
        lastError: 'timeout',
        endedAt: Date.now(),
      });
      await this.slots.releaseBoth(contact.campaignId);
      this.logger.warn(
        `[campaign=${contact.campaignId} contact=${contact.id}] reaped as timeout; slot freed`
      );
    }
  }

  /**
   * Dials as many contacts as the free slots allow, capped per-campaign and globally. Each slot is
   * reserved atomically (per-campaign + global in one Lua step) BEFORE we claim a contact
   * (PENDING -> DIALING), so two workers can never go over the cap. The claimed contacts are then
   * dialed together. Only one fill per campaign runs at a time (BullMQ dedups the job id), so no
   * extra dial lock is needed.
   */
  async fillCampaign(campaignId: string): Promise<void> {
    this.logger.log(`[campaign=${campaignId}] fill start`);
    const campaign = await this.campaignStore.findById(campaignId);
    if (!campaign) {
      this.logger.warn(`[campaign=${campaignId}] fill skipped: campaign not found`);
      return;
    }
    if (!ACTIVE_STATUSES.includes(campaign.status)) {
      this.logger.log(
        `[campaign=${campaignId}] fill skipped: status=${campaign.status} not active`
      );
      return;
    }

    // Manually paused campaigns never dial and never auto-resume — only a user resume clears PAUSED.
    // Check this before the schedule, so a reopening daily window can't wake a paused campaign.
    if (campaign.status === CampaignStatus.PAUSED) {
      this.logger.log(`[campaign=${campaignId}] fill skipped: manually paused`);
      return;
    }

    // Check the dial schedule before anything else, so every dial path respects it.
    const windowState = evaluateDialWindow(campaign);
    this.logger.log(`[campaign=${campaignId}] schedule window=${windowState}`);
    if (windowState === 'before') {
      this.logger.log(`[campaign=${campaign.id}] before schedule start; waiting`);
      return;
    }
    if (windowState === 'expired') {
      await this.campaignStore.updateById(campaign.id, {
        status: CampaignStatus.EXPIRED,
        endedAt: Date.now(),
      });
      this.logger.log(`[campaign=${campaign.id}] schedule window ended -> EXPIRED`);
      return;
    }
    if (windowState === 'paused') {
      if (campaign.status === CampaignStatus.RUNNING) {
        await this.campaignStore.updateById(campaign.id, { status: CampaignStatus.IDLE });
        this.logger.log(`[campaign=${campaign.id}] daily window closed -> IDLE`);
      }
      return;
    }

    // Window is open (or there is no schedule): wake an idle campaign before dialing.
    if (campaign.status === CampaignStatus.IDLE) {
      await this.campaignStore.updateById(campaign.id, { status: CampaignStatus.RUNNING });
      campaign.status = CampaignStatus.RUNNING;
      this.logger.log(`[campaign=${campaign.id}] daily window reopened -> RUNNING`);
    }

    // Nothing waiting to dial? Either we're done, or only live calls remain (their final updates
    // will queue the next fill). Either way, no dialing to do right now.
    const pending = await this.contactService.countByStatus(
      campaignId,
      CampaignContactStatus.PENDING
    );
    this.logger.log(`[campaign=${campaignId}] pending=${pending}`);
    if (pending === 0) {
      this.logger.log(`[campaign=${campaignId}] no pending contacts; checking completion`);
      await this.completeIfDone(campaignId);
      return;
    }

    // We have work: resolve the "call from" number before reserving or claiming anything, so we
    // never leave a contact stuck in DIALING with no call behind it.
    const fromNumber = await this.resolveFromNumber(campaign.agentId);
    if (!fromNumber) {
      this.logger.error(
        `[campaign=${campaign.id}] cannot dial: agent=${campaign.agentId} has no DID number -> FAILED`
      );
      await this.campaignStore.updateById(campaign.id, {
        status: CampaignStatus.FAILED,
        endedAt: Date.now(),
      });
      return;
    }

    const perMax =
      campaign.maxConcurrentCalls ?? this.configService.campaign.maxInFlightPerCampaign;
    const globalMax = this.configService.campaign.maxInFlightGlobal;
    this.logger.log(
      `[campaign=${campaignId}] from=${fromNumber} caps perCampaign=${perMax} global=${globalMax}`
    );

    // Rebuild both counters from the DB if Redis lost them, so reserve never reads a live call as 0.
    if ((await this.slots.peek(campaignId)) === null) {
      this.logger.warn(`[campaign=${campaignId}] per-campaign counter missing; rebuilding from DB`);
      await this.slots.reconcile(campaignId, await this.contactService.countInFlight(campaignId));
    }
    if ((await this.slots.peekGlobal()) === null) {
      this.logger.warn(`[campaign=${campaignId}] global counter missing; rebuilding from DB`);
      await this.slots.reconcileGlobal(await this.contactService.countInFlightGlobal());
    }

    // Reserve + claim each slot atomically; gather the claimed contacts, then dial them together.
    const claimed: CampaignContactEntity[] = [];
    while (true) {
      const code = await this.slots.reserveWithCaps(campaignId, perMax, globalMax);
      if (code === ReserveResult.COUNTER_MISSING) {
        // A counter expired mid-loop (rare). Rebuild and stop; the next fill/backstop carries on.
        this.logger.warn(
          `[campaign=${campaignId}] counter expired mid-fill; rebuilding and stopping`
        );
        await this.slots.reconcile(campaignId, await this.contactService.countInFlight(campaignId));
        await this.slots.reconcileGlobal(await this.contactService.countInFlightGlobal());
        break;
      }
      if (code !== ReserveResult.RESERVED) {
        // Hit a cap (campaign or global) — stop reserving.
        this.logger.log(
          `[campaign=${campaignId}] reserve stopped: ${this.reserveLabel(code)} (claimed=${claimed.length})`
        );
        break;
      }

      const contact = await this.contactService.claimNextPending(campaignId);
      if (!contact) {
        // No pending contacts left — give the reserved slot back and stop.
        await this.slots.releaseBoth(campaignId);
        this.logger.log(
          `[campaign=${campaignId}] no pending left to claim; reserved slot returned`
        );
        break;
      }
      claimed.push(contact);
    }

    if (claimed.length === 0) {
      this.logger.log(
        `[campaign=${campaign.id}] nothing to dial (no free slot / no pending claimed)`
      );
      return;
    }

    // The first real dial moves the campaign from QUEUED to RUNNING.
    if (campaign.status === CampaignStatus.QUEUED) {
      await this.campaignStore.updateById(campaign.id, {
        status: CampaignStatus.RUNNING,
        startedAt: Date.now(),
      });
      this.logger.log(`[campaign=${campaign.id}] status QUEUED -> RUNNING`);
    }

    this.logger.log(`[campaign=${campaign.id}] dialing ${claimed.length} contact(s) in parallel`);
    await Promise.all(claimed.map((contact) => this.dialContact(contact, fromNumber)));
    this.logger.log(`[campaign=${campaign.id}] fill done (dialed=${claimed.length})`);
  }

  /**
   * Mark a campaign COMPLETED once nothing is left open (no PENDING/DIALING/ANSWERED). The update
   * is guarded, so two racing fills or the backstop can't complete it twice or overwrite
   * EXPIRED/FAILED. Also finishes empty campaigns (0 contacts) on the first pass.
   */
  private async completeIfDone(campaignId: string): Promise<void> {
    const open = await this.contactService.countOpen(campaignId);
    if (open > 0) {
      this.logger.debug(`[campaign=${campaignId}] still ${open} contact(s) open; not complete yet`);
      return;
    }
    const completed = await this.campaignStore.markCompletedIfActive(campaignId);
    if (completed) {
      this.logger.log(`[campaign=${campaignId}] all contacts done -> COMPLETED`);
    }
  }

  /**
   * Places the real call for a contact that's already locked as DIALING.
   * On success we save the callId/roomName and wait for pipecat's update.
   * On failure we free the slot and mark the contact FAILED — no update will ever come.
   */
  private async dialContact(contact: CampaignContactEntity, fromNumber: string): Promise<void> {
    const roomName = `campaign_${contact.campaignId}_${contact.id}`;
    this.logger.debug(
      `[campaign=${contact.campaignId} contact=${contact.id}] placing call to=${contact.mobile} room=${roomName}`
    );
    try {
      const { callId } = await this.callService.dialOutbound({
        roomName,
        fromNumber,
        toNumber: contact.mobile,
        custName: contact.custName,
        agentName: contact.agentName,
        intro: contact.intro,
      });

      await this.contactService.updateById(contact.id, { callId, roomName });
      this.logger.log(
        `[campaign=${contact.campaignId} contact=${contact.id}] dialed to=${contact.mobile} callId=${callId}`
      );
    } catch (error) {
      this.logger.error(
        `[campaign=${contact.campaignId} contact=${contact.id}] dial failed: ${this.errorMessage(error)}`
      );
      // We reserved a slot but no call went out (nothing will free it later), so free it now.
      await this.slots.releaseBoth(contact.campaignId);
      await this.contactService.updateById(contact.id, {
        status: CampaignContactStatus.FAILED,
        lastError: this.errorMessage(error),
        endedAt: Date.now(),
      });
    }
  }

  /**
   * Finds the agent's "call from" number. Checks the Redis cache first; on a miss it looks up the
   * agent's DID and caches it. Returns null if the agent has no number. The cache clears when the
   * agent changes, and also expires on its own as a backup.
   */
  private async resolveFromNumber(agentId: string): Promise<string | null> {
    const cached = await this.dialNumberCache.get(agentId);
    if (cached) return cached;

    const agent = await this.agentService.getAgentById(agentId);
    const did = agent?.didId ? await this.didService.findById(agent.didId) : null;
    const fromNumber = did?.didNumber ?? null;
    if (fromNumber) await this.dialNumberCache.set(agentId, fromNumber);
    return fromNumber;
  }

  /** Human-readable reason a reserve stopped, for the logs. */
  private reserveLabel(code: number): string {
    if (code === ReserveResult.CAMPAIGN_FULL) return 'per-campaign cap reached';
    if (code === ReserveResult.GLOBAL_FULL) return 'global cap reached';
    return `code=${code}`;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
