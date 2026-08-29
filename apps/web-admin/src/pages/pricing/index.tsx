import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { PricingView } from 'src/sections/pricing/view';

// ----------------------------------------------------------------------

const metadata = { title: `Pricing - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <PricingView />
    </>
  );
}
