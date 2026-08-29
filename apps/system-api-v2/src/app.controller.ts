import { Controller, Get, Res } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  public constructor(private readonly appService: AppService) {}

  @Get()
  public checkAppIsRunning() {
    return this.appService.checkAppIsRunning();
  }

  @Get('healthcheck')
  public checkHealth(@Res() res) {
    return res.status(204).send();
  }
}
