import type { BoxProps } from '@mui/material/Box';

import { m } from 'framer-motion';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import InputAdornment from '@mui/material/InputAdornment';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import TextField from '@mui/material/TextField';
import { useTheme } from '@mui/material/styles';

import { appConfig } from 'src/provider/app-config/app-config-provider';
import { bgGradient, varAlpha } from 'src/theme/styles';

import { AnimateText, MotionContainer, animateTextClasses, varFade } from 'src/components/animate';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function FaqsHero({ sx, ...other }: BoxProps) {
  const theme = useTheme();

  return (
    <Box
      component='section'
      sx={{
        ...bgGradient({
          color: `0deg, ${varAlpha(theme.vars.palette.grey['900Channel'], 0.8)}, ${varAlpha(theme.vars.palette.grey['900Channel'], 0.8)}`,
          imgUrl: `${appConfig.assetsDir}/assets/images/faqs/hero.webp`,
        }),
        height: { md: 560 },
        py: { xs: 10, md: 0 },
        overflow: 'hidden',
        position: 'relative',
        ...sx,
      }}
      {...other}
    >
      <Container component={MotionContainer}>
        <Box
          sx={{
            bottom: { md: 80 },
            position: { md: 'absolute' },
            textAlign: { xs: 'center', md: 'unset' },
          }}
        >
          <AnimateText
            component='h1'
            variant='h1'
            text={['Where', 'can we help you?']}
            variants={varFade({ distance: 24 }).inRight}
            sx={{
              color: 'common.white',
              [`& .${animateTextClasses.line}[data-index="0"]`]: {
                [`& .${animateTextClasses.word}[data-index="0"]`]: { color: 'primary.main' },
              },
            }}
          />

          <m.div variants={varFade().in}>
            <TextField
              fullWidth
              placeholder='Search support...'
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Iconify
                      icon='eva:search-fill'
                      sx={{ color: 'text.disabled' }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                mt: 5,
                maxWidth: 360,
                [`& .${outlinedInputClasses.root}`]: { bgcolor: 'common.white' },
                [`& .${outlinedInputClasses.input}`]: { typography: 'subtitle1' },
              }}
            />
          </m.div>
        </Box>
      </Container>
    </Box>
  );
}
