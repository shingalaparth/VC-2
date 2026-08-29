import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from '@shared/database/services/auth/auth.service';
import { SessionServiceModule } from '@shared/database/services/session';
import { UserServiceModule } from '@shared/database/services/user';

@Module({
  imports: [
    UserServiceModule,
    SessionServiceModule,
    JwtModule.registerAsync({
      useFactory: () => {
        // MY_NEW_BRAND: JWT signing requires an owner-supplied secret; JWT_SECRET has no default.
        const secret = process.env.JWT_SECRET?.trim();
        if (!secret) throw new Error('JWT_SECRET is required and must not be blank');

        return {
          secret,
        };
      },
    }),
  ],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthServiceModule {}
