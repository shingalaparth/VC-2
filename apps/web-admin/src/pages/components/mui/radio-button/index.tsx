import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { RadioButtonView } from 'src/sections/_examples/mui/radio-button-view';

// ----------------------------------------------------------------------

const metadata = { title: `Radio button | MUI - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <RadioButtonView />
    </>
  );
}
