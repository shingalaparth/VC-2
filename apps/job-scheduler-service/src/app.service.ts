import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  public checkAppIsRunning() {
    return 'App is running';
  }
}
