import { Helmet } from 'react-helmet-async';
import { _jobs } from 'src/_mock/_job';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useParams } from 'src/routes/hooks';
import { JobEditView } from 'src/sections/job/view';

const metadata = { title: `Job edit | Dashboard - ${appConfig.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  const currentJob = _jobs.find((job) => job.id === id);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <JobEditView job={currentJob as any} />
    </>
  );
}
