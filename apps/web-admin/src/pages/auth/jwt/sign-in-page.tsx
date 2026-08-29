import { PageContainer } from '@repo/ui';
import { Helmet } from 'react-helmet-async';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { JwtSignInView } from 'src/views/auth/jwt/jwt-sign-in-view';

const metadata = { title: `Sign in | ${appConfig.appName}` };

// eslint-disable-next-line import/no-default-export
export default function SignInPage() {
  return (
    <PageContainer>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <JwtSignInView />
    </PageContainer>
  );
}
