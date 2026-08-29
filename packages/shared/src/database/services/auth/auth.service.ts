import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SignUpDto } from '@shared/database/models/auth';
import { SignInDto } from '@shared/database/models/auth/dto/signin.dto';
import { SessionEntity } from '@shared/database/models/session';
import { SessionService } from '@shared/database/services/session';
import { UserService } from '@shared/database/services/user';
import { UserRole } from '@shared/enums';
import {
  ExpiredSessionException,
  NotVerifiedUserException,
  SessionNotFoundException,
  UserNotFoundException,
  UserWrongCredentialsException,
} from '@shared/exceptions';
import dayjs from 'dayjs';
import { v4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly sessionService: SessionService
  ) {}

  public async signInWithEmail(signInPayload: SignInDto) {
    const { username, password } = signInPayload;
    const user = await this.userService.findByEmail(username);

    if (!user) {
      throw new UserNotFoundException();
    }

    const isPasswordMatched = await user.isPasswordMatch(password);

    if (!isPasswordMatched) {
      throw new UserWrongCredentialsException();
    }

    if (!user.isEmailVerified) {
      throw new NotVerifiedUserException();
    }

    const refreshToken = v4();
    const refreshTokenExpiresAt = dayjs().add(7, 'day').valueOf();
    const accessToken = this.jwtService.sign(
      { userId: user.id.toString(), userRole: user.role },
      { expiresIn: '1d' }
    );

    return this.sessionService.create({
      user: user.id,
      active: true,
      accessToken,
      refreshToken,
      refreshTokenExpiresAt,
    });
  }

  public async signUpWithEmail(payload: SignUpDto) {
    const { password, email, firstName, lastName } = payload;
    const code = v4();
    this.jwtService.sign({
      code,
      email,
      expiresIn: '1d',
    });
    const user = await this.userService.create({
      firstName,
      lastName,
      email,
      password,
      role: UserRole.USER,
      isEmailVerified: false,
      emailVerificationToken: code,
    });

    if (!user) {
      throw new BadRequestException();
    }

    return user;
  }

  public async logout(userId: string, accessToken: string) {
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new UserNotFoundException();
    }

    const session = await this.sessionService.findActiveSessionByUserIdAndAccessToken(
      accessToken,
      userId
    );

    if (!session) {
      throw new SessionNotFoundException();
    }

    return this.sessionService.update({ id: session.id }, { active: false });
  }

  public async refreshAccessToken({ refreshToken }: { refreshToken: string }) {
    const session =
      await this.sessionService.findActiveSessionByUserIdAndRefreshToken(refreshToken);

    if (!session) {
      throw new SessionNotFoundException();
    }

    if (session.refreshTokenExpiresAt < new Date().getTime()) {
      throw new ExpiredSessionException();
    }

    const user = await this.userService.findById(session.user);

    if (!user) {
      throw new UserNotFoundException();
    }

    const accessToken = this.jwtService.sign(
      { userId: user.id, userRole: user.role },
      { expiresIn: '1d' }
    );
    const updatedSession = new SessionEntity({ ...session, accessToken });

    const updateResult = await this.sessionService.update({ id: session.id }, updatedSession);

    if (updateResult?.isUpdated) {
      return updatedSession;
    }

    return { ...session, accessToken: null };
  }
}
