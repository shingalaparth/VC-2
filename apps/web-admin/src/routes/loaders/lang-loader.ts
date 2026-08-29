import { Lang } from '@repo/ui';
import { LoaderFunctionArgs, redirect } from 'react-router-dom';
import { isLangRequiredInRoute } from 'src/routes/paths';

export const langLoader = ({ params, request }: LoaderFunctionArgs<any>) => {
  const { lang } = params;
  const isLangRequired = isLangRequiredInRoute();
  const { pathname: requestPathname } = new URL(request.url);
  const hasSupportedLanguageInRoute = Object.values(Lang).some(
    (supportedLang) =>
      requestPathname.startsWith(`${supportedLang.toLowerCase()}/`) ||
      requestPathname.startsWith(`/${supportedLang.toLowerCase()}/`)
  );
  const hasSupportedLanguageInLangParam = Object.values(Lang).some(
    (supportedLang) => supportedLang.toLowerCase() === lang
  );

  if (!isLangRequired) {
    if (hasSupportedLanguageInRoute) {
      const routeWithoutLang = requestPathname.replace(/\/[a-z]{2}\/?/, '');
      return redirect(routeWithoutLang);
    }
  }

  if (isLangRequired && !hasSupportedLanguageInLangParam && !hasSupportedLanguageInRoute) {
    return redirect(`/en/${requestPathname}`.replace(/([^:]\/)\/+/g, '$1'));
  }
};
