import type { AxiosEntry } from '@core/axios/axios.types';
import type { AxiosInstance, AxiosRequestConfig } from 'axios';
import axios from 'axios';

export class Axios {
  private readonly axiosInstance: AxiosInstance;

  public constructor(private readonly axiosEntry: AxiosEntry) {
    const { baseUrl: baseURL, ...rest } = this.axiosEntry;

    this.axiosInstance = axios.create({
      ...rest,
      baseURL,
    });
  }

  public get<T>(url: string, config?: AxiosRequestConfig) {
    return this.axiosInstance.get<unknown, T>(url, config);
  }

  public post<B, R>(url: string, data?: B, config?: AxiosRequestConfig) {
    return this.axiosInstance.post<unknown, R>(url, data, config);
  }

  public put<B, R>(url: string, data?: B, config?: AxiosRequestConfig) {
    return this.axiosInstance.put<R>(url, data, config);
  }

  public delete<R>(url: string, config?: AxiosRequestConfig) {
    return this.axiosInstance.delete<R>(url, config);
  }
}
