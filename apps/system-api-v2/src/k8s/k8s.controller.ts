import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AccessTokenGuard, Permission } from '@repo/shared';
import { K8sService } from './k8s.service';

@Controller({ path: 'k8s', version: '1' })
@Permission(['authenticated'])
@UseGuards(AccessTokenGuard)
export class K8sController {
  constructor(private readonly k8s: K8sService) {}

  @Get('pods')
  async getPods() {
    return { pods: await this.k8s.getPods() };
  }

  @Get('pods/:name/logs')
  async getLogs(
    @Param('name') name: string,
    @Query('tail') tail?: string,
    @Query('sinceSeconds') sinceSeconds?: string,
    @Query('container') container?: string
  ) {
    const logs = await this.k8s.getPodLogs(name, {
      tail: tail ? parseInt(tail, 10) : 200,
      sinceSeconds: sinceSeconds ? parseInt(sinceSeconds, 10) : undefined,
      container,
    });
    return { logs };
  }
}
