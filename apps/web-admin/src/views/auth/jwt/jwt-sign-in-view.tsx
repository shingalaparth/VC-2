import { LoadingButton } from '@mui/lab';
import { Box, IconButton, InputAdornment, Link, TextField } from '@mui/material';
import { FormikForm } from '@repo/ui';
import { FormHead } from 'src/auth/components/form-head';
import { Iconify } from 'src/components/iconify';
import { RouterLink } from 'src/routes/components';
import { useJwtSignInView } from 'src/views/auth/jwt/use-jwt-sign-in-view';

export function JwtSignInView() {
  const { signInForm, changePasswordVisibility, isPasswordVisible } = useJwtSignInView();

  return (
    <>
      <FormHead
        title='Sign in to your account'
        sx={{ textAlign: { xs: 'center', md: 'left' } }}
      />

      {/* {!!errorMsg && (
        <Alert
          severity='error'
          sx={{ mb: 3 }}
        >
          {errorMsg}
        </Alert>
      )} */}

      <FormikForm formik={signInForm}>
        <Box
          gap={3}
          display='flex'
          flexDirection='column'
        >
          <TextField
            name='username'
            label='Email address'
            InputLabelProps={{ shrink: true }}
            onChange={signInForm.handleChange}
          />

          <Box
            gap={1.5}
            display='flex'
            flexDirection='column'
          >
            <Link
              component={RouterLink}
              href='#'
              variant='body2'
              color='inherit'
              tabIndex={-1}
              sx={{ alignSelf: 'flex-end' }}
            >
              Forgot password?
            </Link>

            <TextField
              name='password'
              label='Password'
              placeholder='8+ characters'
              type={isPasswordVisible ? 'text' : 'password'}
              onChange={signInForm.handleChange}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton
                      onClick={changePasswordVisibility}
                      edge='end'
                    >
                      <Iconify
                        icon={isPasswordVisible ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <LoadingButton
            fullWidth
            color='inherit'
            size='large'
            type='submit'
            variant='contained'
            loading={signInForm.isSubmitting}
            loadingIndicator='Sign in...'
          >
            Sign in
          </LoadingButton>
        </Box>
      </FormikForm>
    </>
  );
}
