import { Helmet } from 'react-helmet-async';

import { useGetPosts } from 'src/actions/blog';
import { appConfig } from 'src/provider/app-config/app-config-provider';

import { PostListHomeView } from 'src/sections/blog/view';

// ----------------------------------------------------------------------

const metadata = { title: `Post list - ${appConfig.appName}` };

export default function Page() {
  const { posts, postsLoading } = useGetPosts();

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <PostListHomeView
        posts={posts}
        loading={postsLoading}
      />
    </>
  );
}
