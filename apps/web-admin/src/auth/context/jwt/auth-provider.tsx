import { jwtDecode } from 'jwt-decode';
import { useCallback, useEffect, useMemo } from 'react';

import { useSetState } from 'src/hooks/use-set-state';
import { UserService } from 'src/services/user-service';
import { CookieRepository } from 'src/storages';
import { getRoleFromAccessToken } from 'src/utils/role-permissions';

import { AuthContext } from '../auth-context';
import { isValidToken } from './utils';

import type { AuthState } from '../../types';

// ----------------------------------------------------------------------

type Props = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: Props) {
  const { state, setState } = useSetState<AuthState>({
    user: null,
    loading: true,
  });

  const checkUserSession = useCallback(async () => {
    try {
      const accessToken = CookieRepository().getAccessToken();

      if (!accessToken || !isValidToken(accessToken)) {
        setState({ user: null, loading: false });

        return;
      }

      const { data, ok } = await UserService.getCurrentUser();

      if (ok && data) {
        setState({ user: { ...data, accessToken }, loading: false });

        return;
      }

      const decoded = jwtDecode<{ userId?: string; userRole?: string }>(accessToken);

      setState({
        user: {
          id: decoded.userId,
          role: decoded.userRole,
          accessToken,
        },
        loading: false,
      });
    } catch (error) {
      console.error(error);
      setState({ user: null, loading: false });
    }
  }, [setState]);

  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------------------------------------------------------------

  const checkAuthenticated = CookieRepository().getAccessToken()
    ? 'authenticated'
    : 'unauthenticated';

  const status = state.loading ? 'loading' : checkAuthenticated;

  const memoizedValue = useMemo(
    () => ({
      user: state.user
        ? {
            ...state.user,
            role: state.user?.role ?? getRoleFromAccessToken(),
          }
        : null,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
    }),
    [checkUserSession, state.user, status]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
