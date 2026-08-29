export type RedisProviderSetParams = {
  key: string;
  value: string | number | Buffer;
  ttl?: number;
};

export type RedisProviderGetParams = {
  key: string;
};
