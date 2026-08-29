import { Body, Controller, NotImplementedException, Post } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import {
  AuthService,
  CurrentUserId,
  Permission,
  RefreshSessionDto,
  SignInDto,
  SignUpDto,
  UserAccessToken,
} from '@repo/shared';
import { LogoutResponse } from 'src/auth/responses/logout.response';
import { RefreshAccessTokenResponse } from 'src/auth/responses/refresh-access-token.response';
import { SignInWithEmailResponse } from 'src/auth/responses/sign-in-with-email.response';
import { SignUpWithEmailResponse } from 'src/auth/responses/sign-up-with-email.response';

@Controller({ path: 'auth', version: '1' })
export class AuthController {
  public constructor(private readonly authsService: AuthService) {}

  @Post('sign-in')
  @Permission(['guest'])
  @ApiResponse({ description: 'sign into the account with Email and Password' })
  public async signInWithEmail(@Body() payload: SignInDto): Promise<SignInWithEmailResponse> {
    const result = await this.authsService.signInWithEmail(payload);

    return new SignInWithEmailResponse(result);
  }

  @Post('sign-up')
  @Permission(['guest'])
  @ApiResponse({ description: 'creates a new account using email' })
  public async signUpWithEmail(@Body() payload: SignUpDto): Promise<SignUpWithEmailResponse> {
    const result = await this.authsService.signUpWithEmail(payload);

    return new SignUpWithEmailResponse(result);
  }

  @Post('verify-email')
  @Permission(['guest'])
  @ApiResponse({ description: 'verifies email of the account' })
  public async verifyEmail(): Promise<SignInWithEmailResponse> {
    throw new NotImplementedException();
  }

  @Post('logout')
  @Permission(['authenticated'])
  @ApiResponse({ description: 'logs out the current user and clear/deactivate the session' })
  public async logout(
    @CurrentUserId() currentUserId: string,
    @UserAccessToken() accessToken: string
  ): Promise<LogoutResponse> {
    const result = await this.authsService.logout(currentUserId, accessToken);

    return new LogoutResponse({ sessionStatus: result.updatedModel.active });
  }

  @Post('refresh-access-token')
  @Permission(['authenticated'])
  @ApiResponse({ description: 'refresh access-token using refresh-token' })
  public async refreshAccessToken(
    @Body() { refreshToken }: RefreshSessionDto
  ): Promise<RefreshAccessTokenResponse> {
    const result = await this.authsService.refreshAccessToken({ refreshToken });

    return new RefreshAccessTokenResponse(result);
  }
}
