import { useToast } from '@repo/ui';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import type { SignInDto, SignUpDto } from 'src/models';
import { paths } from 'src/routes';
import { AuthService } from 'src/services';
import { CookieRepository } from 'src/storages';

export const useSignInUserMutation = () => {
  const { addToast } = useToast();
  const cookie = CookieRepository();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (params: SignInDto) => {
      const { data } = await AuthService.signIn(params);

      return data;
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: (response) => {
      const { accessToken, refreshToken, refreshTokenExpiresAt } = response;

      cookie.setAccessToken(accessToken);
      cookie.setRefreshToken(refreshToken, refreshTokenExpiresAt);

      addToast({
        message: 'You logged in successfully',
        variant: 'success',
        duration: 750,
        onClose: () => {
          navigate(paths.dashboard.root);
        },
      });
    },
  });
};

export const useSignUpUserMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationFn: async (params: SignUpDto) => {
      const response = await AuthService.signUp(params);

      return !response ? undefined : response.data;
    },
    onError: (reason) => {
      addToast({ message: reason.message, variant: 'error' });
    },
    onSuccess: () => {
      addToast({
        message: 'Account created! Check your email for verification',
        variant: 'success',
        autoHideDuration: 6000,
      });
    },
  });
};
