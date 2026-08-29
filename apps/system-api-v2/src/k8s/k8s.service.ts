import * as fs from 'node:fs';
import * as https from 'node:https';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

const K8S_API = 'kubernetes.default.svc.cluster.local';
const SA_PATH = '/var/run/secrets/kubernetes.io/serviceaccount';
const NAMESPACE = 'default';

export interface K8sPod {
  name: string;
  namespace: string;
  status: string;
  ready: string;
  restarts: number;
  age: string;
  ip: string;
  node: string;
  containers: string[];
}

@Injectable()
export class K8sService implements OnModuleInit {
  private readonly logger = new Logger(K8sService.name);
  private agent: https.Agent | null = null;
  private available = false;

  onModuleInit() {
    try {
      // Verify token file is readable at startup
      fs.readFileSync(`${SA_PATH}/token`, 'utf8');
      const ca = fs.readFileSync(`${SA_PATH}/ca.crt`);
      this.agent = new https.Agent({ ca });
      this.available = true;
      this.logger.log('Kubernetes service account loaded');
    } catch {
      this.logger.warn('Not running inside Kubernetes — k8s log API will return empty results');
    }
  }

  async getPods(): Promise<K8sPod[]> {
    if (!this.available) return [];

    const data = await this.k8sGet(`/api/v1/namespaces/${NAMESPACE}/pods`);
    const items: any[] = data?.items ?? [];

    return items.map((pod) => {
      const cs = pod.status?.containerStatuses ?? [];
      const ready = cs.filter((c: any) => c.ready).length;
      const restarts = cs.reduce((s: number, c: any) => s + (c.restartCount ?? 0), 0);

      return {
        name: pod.metadata?.name ?? '',
        namespace: pod.metadata?.namespace ?? NAMESPACE,
        status: pod.status?.phase ?? 'Unknown',
        ready: `${ready}/${(pod.spec?.containers ?? []).length}`,
        restarts,
        age: this.formatAge(pod.metadata?.creationTimestamp),
        ip: pod.status?.podIP ?? '',
        node: pod.spec?.nodeName ?? '',
        containers: (pod.spec?.containers ?? []).map((c: any) => c.name as string),
      };
    });
  }

  async getPodLogs(
    podName: string,
    opts: { tail?: number; sinceSeconds?: number; container?: string } = {}
  ): Promise<string> {
    if (!this.available) return '';

    const params = new URLSearchParams();
    params.set('tailLines', String(opts.tail ?? 200));
    if (opts.sinceSeconds) params.set('sinceSeconds', String(opts.sinceSeconds));
    if (opts.container) params.set('container', opts.container);

    return this.k8sGetText(`/api/v1/namespaces/${NAMESPACE}/pods/${podName}/log?${params}`);
  }

  // Re-read token on every call so kubelet token rotation is picked up automatically
  private freshToken(): string {
    try {
      return fs.readFileSync(`${SA_PATH}/token`, 'utf8').trim();
    } catch {
      return '';
    }
  }

  private k8sGet(path: string): Promise<any> {
    const token = this.freshToken();
    return new Promise((resolve, reject) => {
      const req = https.get(
        {
          hostname: K8S_API,
          path,
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          agent: this.agent!,
        },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c) => (body += c));
          res.on('end', () => {
            if (res.statusCode && res.statusCode >= 400) {
              this.logger.error(`K8s API ${res.statusCode} for ${path}: ${body.slice(0, 200)}`);
              resolve(null);
              return;
            }
            try {
              resolve(JSON.parse(body));
            } catch {
              reject(new Error(`K8s JSON parse error: ${body.slice(0, 200)}`));
            }
          });
        }
      );
      req.on('error', reject);
    });
  }

  private k8sGetText(path: string): Promise<string> {
    const token = this.freshToken();
    return new Promise((resolve, reject) => {
      const req = https.get(
        {
          hostname: K8S_API,
          path,
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          agent: this.agent!,
        },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c) => (body += c));
          res.on('end', () => {
            if (res.statusCode && res.statusCode >= 400) {
              this.logger.error(`K8s API ${res.statusCode} for ${path}`);
              resolve(
                `[k8s error ${res.statusCode}] ${res.statusCode === 401 ? 'Token not accepted — RBAC may still be applying, try again in a moment.' : res.statusCode === 403 ? 'Permission denied — pod-log-reader RBAC not applied to this service account.' : body.slice(0, 300)}`
              );
              return;
            }
            resolve(body);
          });
        }
      );
      req.on('error', reject);
    });
  }

  private formatAge(ts?: string): string {
    if (!ts) return '-';
    const diff = Date.now() - new Date(ts).getTime();
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    if (d > 0) return `${d}d`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  }
}
