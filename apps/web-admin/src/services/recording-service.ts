import type { RecordingListModel } from 'src/models';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { CookieRepository } from 'src/storages';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export type RecordingListParams = {
  page?: number;
  limit?: number;
  q?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: string;
};

const apiUrl = (path: string, params?: Record<string, string | number | boolean>) => {
  const relativeUrl = `/api/v1/${path}`.replace(/\/\//gi, '/');
  const url = new URL(relativeUrl, appConfig.systemApi.baseUrl);

  Object.entries(params || {}).forEach(([key, value]) => {
    if (![undefined, null, ''].includes(value as string)) {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
};

const getAuthorizedBlob = async (name: string, download = false) => {
  const accessToken = CookieRepository().getAccessToken();
  const response = await fetch(
    apiUrl(ServiceEndpoints.RECORDINGS.file(), {
      name,
      download,
    }),
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.blob();
};

export const RecordingService = {
  getAll: async (params?: RecordingListParams) => {
    return await ServiceHandler<RecordingListModel>({
      url: ServiceEndpoints.RECORDINGS.getAll(),
      method: 'GET',
      params,
    });
  },

  getObjectUrl: async (name: string) => {
    const blob = await getAuthorizedBlob(name);

    return URL.createObjectURL(blob);
  },

  download: async (name: string, fileName: string) => {
    const blob = await getAuthorizedBlob(name, true);
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  },

  deleteByName: async (name: string) => {
    return await ServiceHandler<{ isDeleted: boolean }>({
      url: ServiceEndpoints.RECORDINGS.deleteFile(name),
      method: 'DELETE',
    });
  },
};
