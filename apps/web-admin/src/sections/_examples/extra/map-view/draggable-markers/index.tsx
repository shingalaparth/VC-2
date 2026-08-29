import { useCallback, useState } from 'react';
import type { MapProps, MarkerDragEvent } from 'react-map-gl';
import { ControlPanel } from './control-panel';

export function MapDraggableMarkers({ ...other }: MapProps) {
  const [marker, setMarker] = useState({ latitude: 40, longitude: -100 });

  const [events, logEvents] = useState({});

  const onMarkerDragStart = useCallback((event: MarkerDragEvent) => {
    logEvents((prevEvents) => ({ ...prevEvents, onDragStart: event.lngLat }));
  }, []);

  const onMarkerDrag = useCallback((event: MarkerDragEvent) => {
    logEvents((prevEvents) => ({ ...prevEvents, onDrag: event.lngLat }));

    setMarker({ longitude: event.lngLat.lng, latitude: event.lngLat.lat });
  }, []);

  const onMarkerDragEnd = useCallback((event: MarkerDragEvent) => {
    logEvents((prevEvents) => ({ ...prevEvents, onDragEnd: event.lngLat }));
  }, []);

  return (
    <>
      <ControlPanel events={events} />
    </>
  );
}
