import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AccessTokenGuard, DeleteGeneralResponse, Permission } from '@repo/shared';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { ListCampaignContactsDto } from './dto/list-campaign-contacts.dto';
import { ListCampaignsDto } from './dto/list-campaigns.dto';
import { UpdateCallStatusDto } from './dto/update-call-status.dto';
import {
  CampaignContactResponse,
  ListCampaignContactsResponse,
} from './responses/get-campaign-contact.response';
import {
  CampaignListItemResponse,
  GetCampaignResponse,
  ListCampaignsResponse,
} from './responses/get-campaign.response';

@Controller({ path: 'campaigns', version: '1' })
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Post()
  @Permission(['authenticated'])
  async create(@Body() dto: CreateCampaignDto): Promise<GetCampaignResponse> {
    const campaign = await this.campaignService.create(dto);
    // A brand-new campaign has no call results yet, so every count is 0.
    return GetCampaignResponse.from(campaign, {});
  }

  @Get()
  @Permission(['authenticated'])
  async getAll(@Query() query: ListCampaignsDto): Promise<ListCampaignsResponse> {
    const { items, total, page, limit } = await this.campaignService.findAll(query);
    return {
      items: CampaignListItemResponse.all(items),
      total,
      page,
      limit,
    };
  }

  /** Live dialer health: live calls across all campaigns + queue depth. Must come before ':id'. */
  @Get('stats')
  @Permission(['authenticated'])
  async getStats(): Promise<{ globalInFlight: number | null; queue: Record<string, number> }> {
    return this.campaignService.getStats();
  }

  @Get(':id')
  @Permission(['authenticated'])
  async getById(@Param('id') id: string): Promise<GetCampaignResponse> {
    const campaign = await this.campaignService.findById(id);
    const counts = await this.campaignService.statusCounts(id);
    return GetCampaignResponse.from(campaign, counts);
  }

  /** A campaign's contacts, paged and filterable by dial status (for the detail page). */
  @Get(':id/contacts')
  @Permission(['authenticated'])
  async getContacts(
    @Param('id') id: string,
    @Query() query: ListCampaignContactsDto
  ): Promise<ListCampaignContactsResponse> {
    const { items, total, page, limit } = await this.campaignService.listContacts(id, query);
    return { items: CampaignContactResponse.all(items), total, page, limit };
  }

  /** Manually pause a campaign: stops dialing new contacts; live calls finish on their own. */
  @Post(':id/pause')
  @Permission(['authenticated'])
  async pause(@Param('id') id: string): Promise<GetCampaignResponse> {
    const campaign = await this.campaignService.pause(id);
    const counts = await this.campaignService.statusCounts(id);
    return GetCampaignResponse.from(campaign, counts);
  }

  /** Manually resume a paused campaign: re-engages dialing, respecting the dial schedule. */
  @Post(':id/resume')
  @Permission(['authenticated'])
  async resume(@Param('id') id: string): Promise<GetCampaignResponse> {
    const campaign = await this.campaignService.resume(id);
    const counts = await this.campaignService.statusCounts(id);
    return GetCampaignResponse.from(campaign, counts);
  }

  /** Delete a campaign and its contacts; frees any live call slots it was holding. */
  @Delete(':id')
  @Permission(['authenticated'])
  async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.campaignService.delete(id);
    return new DeleteGeneralResponse({ isDeleted });
  }

  /** Internal call-result callback from pipecat (does nothing for non-campaign calls). */
  @Post('calls/:callId/status')
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  async updateCallStatus(
    @Param('callId') callId: string,
    @Body() dto: UpdateCallStatusDto
  ): Promise<{ success: boolean }> {
    await this.campaignService.handleCallStatus(callId, dto);
    return { success: true };
  }
}
