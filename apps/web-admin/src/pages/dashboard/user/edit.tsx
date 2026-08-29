import { Helmet } from 'react-helmet-async';
import { _userList } from 'src/_mock/_user';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useParams } from 'src/routes/hooks';
import { UserEditView } from 'src/sections/user/view';

const metadata = { title: `User edit | Dashboard - ${appConfig.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  const currentUser = _userList.find((user) => user.id === id);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <UserEditView user={currentUser as any} />
    </>
  );
}
