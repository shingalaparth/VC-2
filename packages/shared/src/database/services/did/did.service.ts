import { Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DidEntity } from '@shared/database/models/did';
import { AgentService } from '@shared/database/services/agent';
import { BaseService } from '@shared/database/services/base.service';
import { CallService } from '@shared/database/services/call';
import { LlmService } from '@shared/database/services/llm';
import { SttService } from '@shared/database/services/stt';
import { TtsService } from '@shared/database/services/tts';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
@Injectable()
export class DidService extends BaseService<DidEntity> {
  public constructor(
    @Inject(getRepositoryToken(DidEntity))
    repository: Repository<DidEntity>,
    private readonly agentService: AgentService,
    private readonly sttService: SttService,
    private readonly ttsService: TtsService,
    private readonly llmService: LlmService,
    private readonly callService: CallService
  ) {
    super(repository);
  }

  // TODO: need to fix this spaghetti service (from old system-api)
  public async getByNumber({
    didNumber,
    inboundCaller,
    inboundChannel,
  }: {
    didNumber: string;
    inboundChannel: string;
    inboundCaller: string;
  }) {
    const did = await this.repository.findOne({ where: { didNumber } });

    if (!did) {
      return {};
    }

    const uuid = uuidv4();

    const result = await this.agentService.getAgentDetailsByDidId(did.id);

    if (!result) {
      return {};
    }

    const { agent, functions } = result;

    const { sttId, ttsId, llmId } = agent;

    const [stt, tts, llm] = await Promise.all([
      this.sttService.findById(sttId),
      this.ttsService.findById(ttsId),
      this.llmService.findById(llmId),
    ]);

    await this.callService.create({
      inboundCaller: inboundCaller,
      inboundChannel: inboundChannel,
      callId: uuid,
      didId: did.id,
      agentId: agent.id,
    });

    return { agent, functions, llm, stt, tts, callID: uuid, did };
  }

  protected newInstance(data: Partial<DidEntity>): DidEntity {
    return new DidEntity(data);
  }
}
