import { Helmet } from 'react-helmet-async';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { PickerView } from 'src/sections/_examples/mui/picker-view';

// ----------------------------------------------------------------------

const metadata = { title: `Date picker | MUI - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <PickerView />
    </>
  );
}
