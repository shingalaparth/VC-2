import { Helmet } from 'react-helmet-async';
import { _tours } from 'src/_mock/_tour';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useParams } from 'src/routes/hooks';
import { TourDetailsView } from 'src/sections/tour/view';

const metadata = { title: `Tour details | Dashboard - ${appConfig.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  const currentTour = _tours.find((tour) => tour.id === id);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <TourDetailsView tour={currentTour as any} />
    </>
  );
}
