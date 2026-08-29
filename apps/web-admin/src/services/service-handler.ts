import type { RestClientResponse } from '@repo/shared';
import { redirect } from 'react-router-dom';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { paths } from 'src/routes';
import { CookieRepository } from 'src/storages';
import { ServiceEndpoints } from './service-endpoints';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface ServiceHandlerOptions<T = any> {
  url: string;
  prefix?: string;
  version?: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTION';
  body?: T;
  params?: { [key: string]: string | number | boolean | Date | undefined | null };
  requiresCredentials?: boolean;
}

const refreshAccessToken = async (refreshToken: string) => {
  return await ServiceHandler<{ refreshToken: string }>({
    url: ServiceEndpoints.AUTH.refreshAccessToken(),
    method: 'POST',
    body: { refreshToken },
    requiresCredentials: false,
  });
};

const logOutOnError401 = async () => {
  CookieRepository().clearAuthTokens();

  window.history.pushState({}, '', '/');
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ServiceHandler = async <R = any, T = any>({
  url,
  prefix = 'api',
  version = 'v1',
  method,
  body,
  params,
  requiresCredentials = true,
}: ServiceHandlerOptions<T>): Promise<RestClientResponse<R>> => {
  const headers = new Headers();
  const timestamp = new Date().getTime();
  let accessToken = CookieRepository().getAccessToken();
  const refreshToken = CookieRepository().getRefreshToken();
  const baseUrl = appConfig.systemApi.baseUrl;
  let relativeUrl = `/${prefix}/${version}/${url}`.replace(/\/\//gi, '/');

  if (method === 'GET' && params) {
    const formattedParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (![undefined, null, ''].includes(value as string | undefined | null)) {
        formattedParams.set(key, String(value));
      }
    });

    const queryString = formattedParams.toString();
    if (queryString) {
      relativeUrl = `${relativeUrl}?${queryString}`;
    }
  }

  const fullUrl = new URL(relativeUrl, baseUrl);

  if (!accessToken && requiresCredentials === true) {
    if (!refreshToken) {
      window.location.replace('/en/auth/sign-in');

      return {
        ok: false,
        data: undefined,
        message: 'unauthorized',
        path: url,
        statusCode: 401,
        timestamp,
      };
    }

    // const refreshAccessTokenResponse = await refreshAccessToken(refreshToken);
    const refreshAccessTokenResponse = await refreshAccessToken(refreshToken);

    if (!refreshAccessTokenResponse || !refreshAccessTokenResponse.ok) {
      redirect(paths.auth.jwt.signIn);

      return {
        ok: false,
        data: undefined,
        message: 'unauthorized',
        path: url,
        statusCode: 401,
        timestamp,
      };
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const refreshData = (refreshAccessTokenResponse as any)?.data;
      CookieRepository().setAccessToken(refreshData?.accessToken);
      CookieRepository().setRefreshToken(
        refreshData?.refreshToken,
        refreshData.refreshTokenExpiresAt
      );

      accessToken = refreshData?.access?.token as string;
    }
  }

  if (['POST', 'PUT', 'PATCH'].includes(method) && body !== undefined) {
    headers.append('Content-Type', 'application/json');
  }

  if (requiresCredentials) {
    headers.append('Authorization', `Bearer ${accessToken}`);
  }

  try {
    const response = await fetch(fullUrl, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const json = (await response.json()) as Partial<RestClientResponse>;

    if (response.status === 401) {
      logOutOnError401();

      if (json.statusCode && json.message) {
        throw new Error(json?.message || response.statusText);
      }

      return {
        ok: false,
        data: undefined,
        message: 'unauthorized',
        path: response.url,
        statusCode: response.status,
        timestamp,
      };
    }

    if (!response.ok) {
      throw new Error(json?.message || response.statusText);
    }

    return {
      ok: true,
      data: json.data,
      message: json.message || '',
      path: response.url,
      statusCode: response.status,
      timestamp,
    };
  } catch (reason) {
    if (reason?.message === 'Unexpected end of JSON input') {
      return {
        ok: true,
        data: undefined,
        message: reason?.message,
        path: url,
        statusCode: 400,
        timestamp,
      };
    }

    throw new Error(reason?.message);
  }
};
