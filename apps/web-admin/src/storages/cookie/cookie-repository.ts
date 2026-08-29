import { jwtDecode } from 'jwt-decode';
import { CookieStore } from './cookie-store';

export const CookieRepository = () => {
  const store = CookieStore();

  const getThemeName = () => {
    const themeName = store.get('webapp_theme');

    return themeName;
  };

  const getMaxAgeFromSeconds = (sec: number) => {
    const currentDateInSeconds = Math.floor(Date.now() / 1000);
    const maxAge = sec - currentDateInSeconds;

    return maxAge;
  };

  const setAccessToken = (accessToken: string) => {
    if (accessToken) {
      const { exp: maxAge } = jwtDecode(accessToken);
      store.set('accessToken', accessToken, { maxAge: getMaxAgeFromSeconds(maxAge!), path: '/' });
    }
  };

  const setRefreshToken = (refreshToken: string, refreshTokenExpiresAt: number) => {
    if (refreshToken) {
      const maxAge = Math.floor(refreshTokenExpiresAt / 1000);
      store.set('refreshToken', refreshToken, { maxAge: getMaxAgeFromSeconds(maxAge!), path: '/' });
    }
  };

  const getAccessToken = (): string => {
    return store.get('accessToken') || '';
  };

  const getRefreshToken = (): string => {
    return store.get('refreshToken') || '';
  };

  const clearAuthTokens = () => {
    store.remove('accessToken', { path: '/' });
    store.remove('refreshToken', { path: '/' });
  };

  return {
    getThemeName,
    setAccessToken,
    setRefreshToken,
    getAccessToken,
    getRefreshToken,
    clearAuthTokens,
  };
};
