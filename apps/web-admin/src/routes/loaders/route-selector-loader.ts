import { LoaderFunctionArgs, redirect } from 'react-router-dom';
import { paths } from 'src/routes/paths';
import { CookieRepository } from 'src/storages';

export const routeSelectorLoader = async ({ params, request }: LoaderFunctionArgs<any>) => {
  const accessToken = CookieRepository().getAccessToken();
  const { pathname } = new URL(request?.url);

  if (!accessToken && pathname !== paths.auth.jwt.signIn) {
    return redirect(paths.auth.jwt.signIn);
  } else if (accessToken && !pathname.startsWith(paths.dashboard.root)) {
    return redirect(paths.dashboard.root);
  }

  return null;
};
