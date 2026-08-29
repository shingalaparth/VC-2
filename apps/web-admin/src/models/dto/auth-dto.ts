import { z } from 'zod';
import { AuthSchema } from '../auth-model';

export const SignInSchema = AuthSchema;
export type SignInDto = z.infer<typeof SignInSchema>;
export interface SignInResponseDto {
  data: {
    accessToken: string;
    refreshToken: string;
    refreshTokenExpiresAt: number;
  };
}

export const SignUpSchema = AuthSchema;
export type SignUpDto = z.infer<typeof SignUpSchema>;
