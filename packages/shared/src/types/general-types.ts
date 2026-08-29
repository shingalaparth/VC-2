/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Url } from 'url';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ObjectLike<T = any> = { [key: string]: T };
export type PartialPayload<T> = Partial<T>;
export type DbOperationConfig = {
  name: string;
  type?: string;
  /** Full connection string (e.g. a MongoDB Atlas mongodb+srv URL). Takes precedence over host/port. */
  url?: string;
  host?: string;
  port?: number;
  database?: string;
  username?: string;
  password?: string;
  ssl?: boolean;
  replicaSet?: string;
  retryWrites?: boolean;
  appName?: string;
};
export type RestClientResponse<T = any> = {
  statusCode: number;
  message: string;
  ok: boolean;
  timestamp: number;
  path: Url | string;
  data: T | undefined;
};

//
export type PaginatedSchema<T = any> = {
  segment: T[]; // a slice of all results
  total: number; // total items we have in database based on filters
  offset: number; // like which page in UI we are visiting
  limit: number; // like how many items per page
};
