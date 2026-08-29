import { Helmet } from 'react-helmet-async';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { appConfig } from 'src/provider/app-config/app-config-provider';

// ----------------------------------------------------------------------

const metadata = { title: `Blank - ${appConfig.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <Container>
        <Typography variant='h4'>Blank</Typography>
      </Container>
    </>
  );
}
