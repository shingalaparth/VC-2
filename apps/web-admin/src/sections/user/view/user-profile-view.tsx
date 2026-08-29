import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useCallback, useState } from 'react';
import { _userAbout, _userFeeds, _userFollowers, _userFriends, _userGallery } from 'src/_mock';
import { useMockedUser } from 'src/auth/hooks';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Iconify } from 'src/components/iconify';
import { useTabs } from 'src/hooks/use-tabs';
import { DashboardContent } from 'src/layouts/dashboard';
import { paths } from 'src/routes/paths';
import { ProfileCover } from '../profile-cover';
import { ProfileFollowers } from '../profile-followers';
import { ProfileFriends } from '../profile-friends';
import { ProfileGallery } from '../profile-gallery';
import { ProfileHome } from '../profile-home';

const TABS = [
  {
    value: 'profile',
    label: 'Profile',
    icon: (
      <Iconify
        icon='solar:user-id-bold'
        width={24}
      />
    ),
  },
  {
    value: 'followers',
    label: 'Followers',
    icon: (
      <Iconify
        icon='solar:heart-bold'
        width={24}
      />
    ),
  },
  {
    value: 'friends',
    label: 'Friends',
    icon: (
      <Iconify
        icon='solar:users-group-rounded-bold'
        width={24}
      />
    ),
  },
  {
    value: 'gallery',
    label: 'Gallery',
    icon: (
      <Iconify
        icon='solar:gallery-wide-bold'
        width={24}
      />
    ),
  },
];

export function UserProfileView() {
  const { user } = useMockedUser();
  const [searchFriends, setSearchFriends] = useState('');
  const tabs = useTabs('profile');
  const handleSearchFriends = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchFriends(event.target.value);
  }, []);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading='Profile'
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'User', href: paths.dashboard.user.root },
          { name: user?.displayName },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card sx={{ mb: 3, height: 290 }}>
        <ProfileCover
          role={_userAbout.role as any}
          name={user?.displayName}
          avatarUrl={user?.photoURL}
          coverUrl={_userAbout.coverUrl}
        />

        <Box
          display='flex'
          justifyContent={{ xs: 'center', md: 'flex-end' }}
          sx={{
            width: 1,
            bottom: 0,
            zIndex: 9,
            px: { md: 3 },
            position: 'absolute',
            bgcolor: 'background.paper',
          }}
        >
          <Tabs
            value={tabs.value}
            onChange={tabs.onChange}
          >
            {TABS.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                icon={tab.icon}
                label={tab.label}
              />
            ))}
          </Tabs>
        </Box>
      </Card>

      {tabs.value === 'profile' && (
        <ProfileHome
          info={_userAbout as any}
          posts={_userFeeds as any}
        />
      )}

      {tabs.value === 'followers' && <ProfileFollowers followers={_userFollowers as any} />}

      {tabs.value === 'friends' && (
        <ProfileFriends
          friends={_userFriends as any}
          searchFriends={searchFriends}
          onSearchFriends={handleSearchFriends}
        />
      )}

      {tabs.value === 'gallery' && <ProfileGallery gallery={_userGallery as any} />}
    </DashboardContent>
  );
}
