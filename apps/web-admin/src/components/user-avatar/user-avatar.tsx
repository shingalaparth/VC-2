import { Avatar } from '@mui/material';
import { useUserAvatar } from './use-user-avatar';

interface UserAvatarProps {
  avatarUrl?: string;
  preferUrl?: boolean;
  username: string;
}

export const UserAvatar = ({ avatarUrl, username, preferUrl = true }: UserAvatarProps) => {
  const { stringAvatar } = useUserAvatar();

  return preferUrl && avatarUrl ? (
    <img
      alt='user avatar'
      src={avatarUrl}
    />
  ) : (
    <Avatar {...stringAvatar(username)} />
  );
};
