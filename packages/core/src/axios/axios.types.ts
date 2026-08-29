export type AxiosEntry = {
  baseUrl: string;
  headers: Record<string, string>;
  auth?: {
    username: string;
    password: string;
  };
};
