import { useCallback, useState } from 'react';
import type { MapProps } from 'react-map-gl';
import { ControlPanel } from './control-panel';

type Props = MapProps & {
  themes: {
    [key: string]: string;
  };
};

export function MapChangeTheme({ themes, ...other }: Props) {
  const [selectTheme, setSelectTheme] = useState('outdoors');

  const handleChangeTheme = useCallback((value: string) => setSelectTheme(value), []);

  return (
    <>
      <ControlPanel
        themes={themes}
        selectTheme={selectTheme}
        onChangeTheme={handleChangeTheme}
      />
    </>
  );
}
