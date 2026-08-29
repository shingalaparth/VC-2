import type { BoxProps } from '@mui/material/Box';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

// ----------------------------------------------------------------------

export function SignUpTerms({ sx, ...other }: BoxProps) {
  return (
    <Box
      component='span'
      sx={{
        mt: 3,
        display: 'block',
        textAlign: 'center',
        typography: 'caption',
        color: 'text.secondary',
        ...sx,
      }}
      {...other}
    >
      {'By signing up, I agree to '}
      {/* MY_NEW_BRAND: Placeholder only — replace with company-approved Terms content reviewed by your legal adviser. */}
      <Link
        href='https://MY_DOMAIN/terms'
        underline='always'
        color='text.primary'
      >
        Terms of service
      </Link>
      {' and '}
      {/* MY_NEW_BRAND: Placeholder only — replace with company-approved Privacy content reviewed by your legal adviser. */}
      <Link
        href='https://MY_DOMAIN/privacy'
        underline='always'
        color='text.primary'
      >
        Privacy policy
      </Link>
      .
    </Box>
  );
}
