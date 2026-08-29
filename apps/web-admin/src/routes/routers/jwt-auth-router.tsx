import { lazy } from 'react';
import { redirect } from 'react-router-dom';
import { AuthLayout } from 'src/layouts/auth/auth-layout';
import { paths } from 'src/routes/paths';
import { AuthService } from 'src/services';
import { CookieRepository } from 'src/storages';

const SignInPage = lazy(() => import('src/pages/auth/jwt/sign-in-page'));

export const jwtAuthRouter = {
  path: paths.auth.root,
  element: <AuthLayout />,
  loader: async () => {
    const refreshToken = CookieRepository().getRefreshToken();

    if (!refreshToken) {
      return {};
    }

    const { ok, data: response } = (await AuthService.refreshAccessToken(refreshToken)) as any;

    if (!response || !ok) {
      return {};
    }

    CookieRepository().setAccessToken(response.accessToken);

    return redirect(paths.dashboard.root);
  },
  children: [
    {
      path: paths.auth.jwt.signIn,
      element: <SignInPage />,
    },
  ],
};
