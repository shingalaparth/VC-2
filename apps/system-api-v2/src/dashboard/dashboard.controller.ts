import { Controller, Get } from '@nestjs/common';
import { Permission } from '@repo/shared';
import { DashboardService } from './dashboard.service';
import type { DashboardOverviewResponse } from './dashboard.types';

@Controller({ path: 'dashboard', version: '1' })
export class DashboardController {
  public constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @Permission(['authenticated'])
  public async getOverview(): Promise<DashboardOverviewResponse> {
    return this.dashboardService.getOverview();
  }
}
