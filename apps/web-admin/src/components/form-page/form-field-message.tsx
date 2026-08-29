import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';

import { formPageFieldMessageSx } from './form-page-form-styles';

type FormFieldMessageProps = {
  message?: string | false | null;
};

/** Red validation message with leading error icon (below Select / standalone). */
export function FormFieldMessage({ message }: FormFieldMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <FormHelperText
      error
      component='div'
      sx={formPageFieldMessageSx}
    >
      <FormFieldErrorContent message={message} />
    </FormHelperText>
  );
}

/** Inline helper for TextField `helperText`. */
export function FormFieldHelper({ message }: { message: string }) {
  return <FormFieldErrorContent message={message} />;
}

function FormFieldErrorContent({ message }: { message: string }) {
  return (
    <Box
      component='span'
      sx={{ display: 'inline-flex', alignItems: 'flex-start', gap: 0.625 }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 15, mt: '1px', flexShrink: 0 }} />
      <Box component='span'>{message}</Box>
    </Box>
  );
}
