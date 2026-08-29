import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { Auth0SignInView } from 'src/auth/view/auth0';

// ----------------------------------------------------------------------

const metadata = { title: `Sign in | Auth0 - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <Auth0SignInView />
    </>
  );
}
