import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { AmplifySignUpView } from 'src/auth/view/amplify';

// ----------------------------------------------------------------------

const metadata = { title: `Sign up | Amplify - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <AmplifySignUpView />
    </>
  );
}
