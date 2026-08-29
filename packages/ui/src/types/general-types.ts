import type { HTMLAttributes } from 'react';

export type ReactBasicProps = HTMLAttributes<HTMLDivElement>;
export type ReactOnlyChildrenProps = Pick<ReactBasicProps, 'children'>;
