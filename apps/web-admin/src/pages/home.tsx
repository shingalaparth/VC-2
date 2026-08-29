import { Helmet } from 'react-helmet-async';

import { HomeView } from 'src/sections/home/view';

// ----------------------------------------------------------------------

const metadata = {
  title: 'MY_NEW_BRAND',
  description:
    // MY_NEW_BRAND: Template-vendor metadata replaced with neutral application branding.
    'MY_NEW_BRAND standalone administration application',
};

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
        <meta
          name='description'
          content={metadata.description}
        />
      </Helmet>

      <HomeView />
    </>
  );
}
