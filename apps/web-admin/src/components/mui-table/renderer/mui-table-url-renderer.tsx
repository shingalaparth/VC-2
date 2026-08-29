import LaunchIcon from '@mui/icons-material/Launch';
import { IconButton, Stack, Typography } from '@mui/material';

interface MuiTableUrlRendererProps {
  url: string;
}

export const MuiTableUrlRenderer = ({ url }: MuiTableUrlRendererProps) => {
  const shortFormOfUrl = () => {
    return `${url.substring(0, 10)}...${url.substring(url.length - 10)}`;
  };

  return (
    <Stack
      direction={'row'}
      alignItems={'center'}
      justifyContent={'center'}
    >
      <Typography component={'span'}>{shortFormOfUrl()}</Typography>
      <IconButton
        target='_blank'
        href={url}
      >
        <LaunchIcon />
      </IconButton>
    </Stack>
  );
};
