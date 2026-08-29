import { varAlpha } from '../styles';
import type { ThemeColorScheme } from '../types';
import { common, error, grey, info, primary, secondary, success, warning } from './palette';

export interface CustomShadows {
  z1?: string;
  z4?: string;
  z8?: string;
  z12?: string;
  z16?: string;
  z20?: string;
  z24?: string;
  //
  primary?: string;
  secondary?: string;
  info?: string;
  success?: string;
  warning?: string;
  error?: string;
  //
  card?: string;
  dialog?: string;
  dropdown?: string;
}

declare module '@mui/material/styles' {
  interface Theme {
    customShadows: CustomShadows;
  }
  interface ThemeOptions {
    customShadows?: CustomShadows;
  }
  interface ThemeVars {
    customShadows: CustomShadows;
  }
}

// ----------------------------------------------------------------------

export function createShadowColor(colorChannel: string) {
  return `0 8px 16px 0 ${varAlpha(colorChannel, 0.24)}`;
}

export function customShadows(colorScheme: ThemeColorScheme) {
  const colorChannel = colorScheme === 'light' ? grey['500Channel'] : common.blackChannel;

  return {
    z1: `0 1px 2px 0 ${varAlpha(colorChannel!, 0.05)}`,
    z4: `0 1px 3px 0 ${varAlpha(colorChannel!, 0.1)}, 0 1px 2px -1px ${varAlpha(colorChannel!, 0.1)}`,
    z8: `0 4px 6px -1px ${varAlpha(colorChannel!, 0.1)}, 0 2px 4px -2px ${varAlpha(colorChannel!, 0.1)}`,
    z12: `0 10px 15px -3px ${varAlpha(colorChannel!, 0.1)}, 0 4px 6px -4px ${varAlpha(colorChannel!, 0.1)}`,
    z16: `0 12px 20px -4px ${varAlpha(colorChannel!, 0.12)}, 0 6px 10px -6px ${varAlpha(colorChannel!, 0.1)}`,
    z20: `0 16px 24px -4px ${varAlpha(colorChannel!, 0.14)}, 0 8px 12px -6px ${varAlpha(colorChannel!, 0.1)}`,
    z24: `0 20px 30px -6px ${varAlpha(colorChannel!, 0.16)}, 0 10px 16px -8px ${varAlpha(colorChannel!, 0.1)}`,
    dialog: `0 25px 50px -12px ${varAlpha(common.blackChannel!, 0.25)}`,
    card: `0 1px 3px 0 ${varAlpha(colorChannel!, 0.08)}, 0 1px 2px -1px ${varAlpha(colorChannel!, 0.08)}`,
    dropdown: `0 4px 6px -1px ${varAlpha(colorChannel!, 0.1)}, 0 2px 4px -2px ${varAlpha(colorChannel!, 0.1)}`,
    primary: createShadowColor(primary.mainChannel!),
    secondary: createShadowColor(secondary.mainChannel!),
    info: createShadowColor(info.mainChannel!),
    success: createShadowColor(success.mainChannel!),
    warning: createShadowColor(warning.mainChannel!),
    error: createShadowColor(error.mainChannel!),
  };
}
