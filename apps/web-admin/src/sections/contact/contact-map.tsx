import type { BoxProps } from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';

type ContactMapProps = BoxProps & {
  contacts: {
    latlng: number[];
    address: string;
    phoneNumber: string;
  }[];
};

export function ContactMap({ contacts, sx, ...other }: ContactMapProps) {
  const theme = useTheme();

  const [popupInfo, setPopupInfo] = useState<ContactMapProps['contacts'][0] | null>(null);

  return <></>;
}
