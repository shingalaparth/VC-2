import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { TerminusModule } from '@nestjs/terminus';
import { AccessGuard } from '@repo/shared';
import { ZodValidationPipe } from 'nestjs-zod';
import { AgentFuncModule } from 'src/agent-func/agent-func.module';
import { AgentModule } from 'src/agent/agent.module';
import { CallInfoModule } from 'src/call-info/call-info.module';
import { ConfigService } from 'src/config/config.service';
import { FuncModule } from 'src/func/func.module';
import { LlmModule } from 'src/llm/llm.module';
import { LogModule } from 'src/log/log.module';
import { RecordingModule } from 'src/recording/recording.module';
import { SttModule } from 'src/stt/stt.module';
import { TtsModule } from 'src/tts/tts.module';
import { UsersModule } from 'src/user/user.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DidModule } from './did/did.module';
import { CallModule } from './call/call.module';
import { CampaignModule } from './campaign/campaign.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DatabaseModule } from './database/database.module';
import { K8sModule } from './k8s/k8s.module';

@Module({
  imports: [
    DatabaseModule.forRoot(true), // api owns the DB schema: runs migrations + sync
    TerminusModule,
    HttpModule,
    UsersModule,
    AuthModule,
    DidModule,
    LlmModule,
    AgentModule,
    FuncModule,
    AgentFuncModule,
    SttModule,
    TtsModule,
    LogModule,
    CallInfoModule,
    CallModule,
    CampaignModule,
    DashboardModule,
    RecordingModule,
    K8sModule,
  ],
  controllers: [AppController],
  providers: [
    JwtService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_GUARD,
      useClass: AccessGuard,
    },
    AppService,
    ConfigService,
  ],
})
export class AppModule {}
