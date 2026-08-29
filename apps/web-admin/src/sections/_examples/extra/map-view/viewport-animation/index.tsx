import { useCallback, useRef, useState } from 'react';
import type { MapProps, MapRef } from 'react-map-gl';
import type { CityProps } from './control-panel';
import { ControlPanel } from './control-panel';

type Props = MapProps & {
  data: CityProps[];
};

export function MapViewportAnimation({ data, ...other }: Props) {
  const mapRef = useRef<MapRef>(null);

  const [selectedCity, setSelectedCity] = useState(data[2]?.city || '');

  const onSelectCity = useCallback(
    (
      event: React.ChangeEvent<HTMLInputElement>,
      {
        longitude,
        latitude,
      }: {
        longitude: number;
        latitude: number;
      }
    ) => {
      setSelectedCity(event.target.value);
      mapRef.current?.flyTo({ center: [longitude, latitude], duration: 2000 });
    },
    []
  );

  return (
    <ControlPanel
      data={data}
      selectedCity={selectedCity}
      onSelectCity={onSelectCity}
    />
  );
}
