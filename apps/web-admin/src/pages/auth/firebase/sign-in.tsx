import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { FirebaseSignInView } from 'src/auth/view/firebase';

// ----------------------------------------------------------------------

const metadata = { title: `Sign in | Firebase - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <FirebaseSignInView />
    </>
  );
}
