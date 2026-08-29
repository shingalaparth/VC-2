import { Helmet } from 'react-helmet-async';
import { _jobs } from 'src/_mock/_job';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useParams } from 'src/routes/hooks';
import { JobDetailsView } from 'src/sections/job/view';

const metadata = { title: `Job details | Dashboard - ${appConfig.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  const currentJob = _jobs.find((job) => job.id === id);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <JobDetailsView job={currentJob as any} />
    </>
  );
}
