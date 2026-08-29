import { Injectable } from '@nestjs/common';
import { ConfigProvider } from '@repo/api';
import { BaseTaskProvider } from 'src/scheduler/tasks/base/base-task.provider';

@Injectable()
export class SystemApiTaskProvider extends BaseTaskProvider<{
  status: number;
  statusText: string;
}> {
  public constructor(private readonly configProvider: ConfigProvider) {
    super({
      axiosConfig: {
        baseUrl: configProvider.accessPoints.internal.systemApi,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    });
  }

  protected async execute(): Promise<{ status: number; statusText: string }> {
    const response = await this.axios.get<{ status: number; statusText: string }>(
      '/api/healthcheck'
    );

    return { status: response.status, statusText: response.statusText };
  }

  protected onResponse(_job, response): Promise<boolean> {
    return Promise.resolve(response.status === 204);
  }
}
