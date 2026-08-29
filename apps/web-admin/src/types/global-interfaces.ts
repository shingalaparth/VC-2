import { HTMLAttributes } from 'react';

export interface ComponentCommonProps extends Pick<HTMLAttributes<HTMLDivElement>, 'children'> {}

export type JSXRenderableArray<T = unknown> = (T & {
  key: string;
  label: (...args: any[]) => string;
  renderable?: (...args: any[]) => boolean;
  children?: JSXRenderableArray<T>[];
})[];

export type SupportedLanguages = 'en' | 'fr';
