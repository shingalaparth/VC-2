import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { CenteredResetPasswordView } from 'src/auth/view/auth-demo/centered';

// ----------------------------------------------------------------------

const metadata = { title: `Reset password | Layout centered - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <CenteredResetPasswordView />
    </>
  );
}
