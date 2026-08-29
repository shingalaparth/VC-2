import { useTheme } from '@mui/material/styles';
import { useCallback, useMemo, useState } from 'react';
import type { FillLayer, MapLayerMouseEvent, MapProps } from 'react-map-gl';
import { Layer, Source } from 'react-map-gl';

export function MapHighlightByFilter({ ...other }: MapProps) {
  const theme = useTheme();

  const countiesLayer: Omit<FillLayer, 'source'> = {
    'id': 'counties',
    'type': 'fill',
    'source-layer': 'original',
    'paint': {
      'fill-outline-color': theme.palette.grey[900],
      'fill-color': theme.palette.grey[900],
      'fill-opacity': 0.12,
    },
  };

  const highlightLayer: FillLayer = {
    'id': 'counties-highlighted',
    'type': 'fill',
    'source': 'counties',
    'source-layer': 'original',
    'paint': {
      'fill-outline-color': theme.palette.error.main,
      'fill-color': theme.palette.error.main,
      'fill-opacity': 0.48,
    },
  };

  const [hoverInfo, setHoverInfo] = useState<{
    countyName: string;
    longitude: number;
    latitude: number;
  } | null>(null);

  const onHover = useCallback((event: MapLayerMouseEvent) => {
    const county = event.features && (event.features[0] as any);

    setHoverInfo({
      longitude: event.lngLat.lng,
      latitude: event.lngLat.lat,
      countyName: county && county.properties?.COUNTY,
    });
  }, []);

  const selectedCounty = (hoverInfo && hoverInfo.countyName) || '';

  const filter: any = useMemo(() => ['in', 'COUNTY', selectedCounty], [selectedCounty]);

  return (
    <Source
      type='vector'
      url='mapbox://mapbox.82pkq93d'
    >
      <Layer
        beforeId='waterway-label'
        {...countiesLayer}
      />
      <Layer
        beforeId='waterway-label'
        {...highlightLayer}
        filter={filter}
      />
    </Source>
  );
}
