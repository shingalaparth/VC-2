import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { SupabaseSignInView } from 'src/auth/view/supabase';

// ----------------------------------------------------------------------

const metadata = { title: `Sign in | Supabase - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SupabaseSignInView />
    </>
  );
}
