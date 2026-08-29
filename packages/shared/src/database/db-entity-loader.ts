import { AgentEntity } from '@shared/database/models/agent';
import { AgentFuncEntity } from '@shared/database/models/agent-func';
import { CallEntity } from '@shared/database/models/call';
import { CallInfoEntity } from '@shared/database/models/call-info';
import { CampaignEntity } from '@shared/database/models/campaign';
import { CampaignContactEntity } from '@shared/database/models/campaign-contact';
import { DidEntity } from '@shared/database/models/did';
import { FuncEntity } from '@shared/database/models/func';
import { LlmEntity } from '@shared/database/models/llm';
import { LogEntity } from '@shared/database/models/log';
import { SessionEntity } from '@shared/database/models/session';
import { SttEntity } from '@shared/database/models/stt';
import { TtsEntity } from '@shared/database/models/tts';
import { UserEntity } from '@shared/database/models/user';
import { JobEntity } from '@shared/database/models/job';

export const databaseEntities = [
  UserEntity,
  SessionEntity,
  CallEntity,
  CallInfoEntity,
  CampaignEntity,
  CampaignContactEntity,
  FuncEntity,
  AgentEntity,
  AgentFuncEntity,
  DidEntity,
  SttEntity,
  TtsEntity,
  SttEntity,
  LlmEntity,
  LogEntity,
  JobEntity,
];
