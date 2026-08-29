import { useCallback, useState } from 'react';
import type { MapProps } from 'react-map-gl';
import { ControlPanel } from './control-panel';

// ----------------------------------------------------------------------

export function MapInteraction({ ...other }: MapProps) {
  const [settings, setSettings] = useState({
    minZoom: 0,
    maxZoom: 20,
    minPitch: 0,
    maxPitch: 85,
    dragPan: true,
    boxZoom: true,
    keyboard: true,
    touchZoom: true,
    dragRotate: true,
    scrollZoom: true,
    touchPitch: true,
    touchRotate: true,
    doubleClickZoom: true,
    touchZoomRotate: true,
  });

  const updateSettings = useCallback(
    (name: string, value: boolean | number) =>
      setSettings((prevSettings) => ({ ...prevSettings, [name]: value })),
    []
  );

  return (
    <ControlPanel
      settings={settings}
      onChange={updateSettings}
    />
  );
}
