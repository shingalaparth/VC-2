import { Helmet } from 'react-helmet-async';
import { InitiateCallView } from 'src/views/dashboard/agents/initiate-call/initiate-call-view';

export default function InitiateCallPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Initiate Call</title>
      </Helmet>

      <InitiateCallView />
    </>
  );
}
