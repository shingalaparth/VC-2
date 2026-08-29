import { useState } from 'react';
import type { MapProps } from 'react-map-gl';

type CountryProps = {
  name: string;
  capital: string;
  latlng: number[];
  photoUrl: string;
  timezones: string[];
  country_code: string;
};

type Props = MapProps & {
  data: CountryProps[];
};

export function MapMarkersPopups({ data, ...other }: Props) {
  const [popupInfo, setPopupInfo] = useState<CountryProps | null>(null);

  return <></>;
}
