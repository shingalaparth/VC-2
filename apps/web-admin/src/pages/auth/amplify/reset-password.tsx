import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { AmplifyResetPasswordView } from 'src/auth/view/amplify';
// ----------------------------------------------------------------------

const metadata = { title: `Reset password | Amplify - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <AmplifyResetPasswordView />
    </>
  );
}
