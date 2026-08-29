import { Typography } from '@mui/material';
import { ReactNode } from 'react';

interface TermProps {
  children: string;
  transform?:
    | 'none'
    | 'capitalize'
    | 'uppercase'
    | 'uppercase:first-letter'
    | 'lowercase'
    | 'full-width'
    | 'full-size-kana';
  spaceAfter?: number;
  spaceBefore?: number;
  head?: ReactNode;
  tail?: ReactNode;
  size?: number | string;
  weight?: number | string;
  height?: number | string;
}

const mapTerm: { [key: string]: string } = {
  'llm': 'LLM',
  'all llm': 'All LLM',
  'add new llm': 'Add new LLM',
  'stt': 'STT',
  'all stt': 'All STT',
  'add new stt': 'Add new STT',
  'did': 'DID',
  'all did': 'All DID',
  'add new did': 'Add new DID',
  'tts': 'TTS',
  'all tts': 'All TTS',
  'add new tts': 'Add new TTS',
  'create': 'Submit',
  'update': 'Submit',
};

export const Term = ({
  children,
  transform = 'uppercase:first-letter',
  spaceAfter = 0,
  spaceBefore = 0,
  head,
  tail,
  size = 'inherit',
  weight = 'inherit',
  height = 'inherit',
}: TermProps) => {
  const addSpace = (count: number) => {
    return { __html: '&nbsp;'.repeat(count) };
  };
  return (
    <Typography
      className='term-root'
      component={'span'}
      sx={
        transform === 'uppercase:first-letter'
          ? {
              'display': 'inline-block',
              'fontSize': size,
              'fontWeight': weight,
              'lineHeight': height,
              ':first-letter': { textTransform: 'uppercase' },
            }
          : {
              textTransform: transform,
              fontSize: size,
              fontWeight: weight,
              lineHeight: height,
            }
      }
    >
      <span dangerouslySetInnerHTML={addSpace(spaceBefore)} />
      {head}
      {mapTerm[children] || children}
      {tail}
      <span dangerouslySetInnerHTML={addSpace(spaceAfter)} />
    </Typography>
  );
};
