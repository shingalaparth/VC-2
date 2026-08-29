import type { SignInDto, SignUpDto } from 'src/models';
import { ServiceEndpoints } from './service-endpoints';
import { ServiceHandler } from './service-handler';

export const AuthService = {
  signIn: async (params: SignInDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AUTH.signIn(),
      method: 'POST',
      body: params,
      requiresCredentials: false,
    });
  },
  signUp: async (params: SignUpDto) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AUTH.signUp(),
      method: 'POST',
      body: params,
      requiresCredentials: false,
    });
  },
  refreshAccessToken: async (refreshToken: string) => {
    return await ServiceHandler({
      url: ServiceEndpoints.AUTH.refreshAccessToken(),
      method: 'POST',
      body: { refreshToken },
      requiresCredentials: false,
    });
  },
};
