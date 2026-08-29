import { Helmet } from 'react-helmet-async';
import { appConfig } from 'src/provider/app-config/app-config-provider';

const metadata = { title: `Map | Components - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>
    </>
  );
}
