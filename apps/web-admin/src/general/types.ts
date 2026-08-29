import type { HTMLAttributes } from 'react';

export type BasicComponentProps = HTMLAttributes<HTMLDivElement>;
export type OnlyChildrenProp = Pick<BasicComponentProps, 'children'>;
