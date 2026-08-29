import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { AmplifyVerifyView } from 'src/auth/view/amplify';

// ----------------------------------------------------------------------

const metadata = { title: `Verify | Amplify - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <AmplifyVerifyView />
    </>
  );
}
