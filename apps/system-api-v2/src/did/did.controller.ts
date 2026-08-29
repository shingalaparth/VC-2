import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RedisProvider } from '@repo/api';
import {
  AccessTokenGuard,
  AgentEntity,
  AgentService,
  CallInfoService,
  CreateDidDto,
  DeleteGeneralResponse,
  DidEntity,
  DidService,
  FuncEntity,
  LlmEntity,
  Permission,
  RestController,
  SttEntity,
  TtsEntity,
  TtsProvider,
  UpdateDidDto,
} from '@repo/shared';
import { GetByNumberParamsDto } from 'src/did/dto/GetByNumberParams.dto';
import { GetByNumberQueryDto } from 'src/did/dto/GetByNumberQuery.dto';
import { CreateDidResponse } from 'src/did/responses/create-did.response';
import { GetDidWithQueryResponse } from 'src/did/responses/get-did-with-query.response';
import { GetDidResponse } from 'src/did/responses/get-did.response';
import { GetDidsResponse } from 'src/did/responses/get-dids.response';
import { UpdateDidResponse } from 'src/did/responses/update-did.response';
import {
  buildOutboundContextOverlay,
  type OutboundOverlayInput,
} from 'src/call/outbound-context.util';

@Controller({ path: 'dids', version: '1' })
export class DidController extends RestController {
  private readonly logger = new Logger(DidController.name);

  public constructor(
    service: DidService,
    private readonly redisProvider: RedisProvider,
    private readonly agentService: AgentService,
    private readonly callInfoService: CallInfoService
  ) {
    super(service);
  }

  @Post()
  @Permission(['authenticated'])
  public async create(@Body() payload: CreateDidDto): Promise<CreateDidResponse> {
    const did = await this.createModel(payload);

    return new CreateDidResponse(did);
  }

  @Put(':id')
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateDidDto>
  ): Promise<UpdateDidResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateDidResponse({ isUpdated, ...updatedModel });
  }

  @Get('number/:didNumber')
  @Permission(['internal'])
  @UseGuards(AccessTokenGuard)
  public async getByNumber(
    @Param() { didNumber }: GetByNumberParamsDto,
    @Query() { inboundcaller, inboundchannel, room_name }: GetByNumberQueryDto
  ) {
    let didNumberForLookup = didNumber;
    if (room_name) {
      const overlayRaw = await this.redisProvider.get({
        key: `outbound_context:${room_name}`,
      });
      if (typeof overlayRaw === 'string') {
        try {
          const overlay = JSON.parse(overlayRaw) as { fromNumber?: string };
          if (overlay.fromNumber?.trim()) {
            didNumberForLookup = overlay.fromNumber.trim();
            this.logger.log(
              `[outbound] using stored fromNumber for lookup room_name=${room_name} didNumberForLookup=${didNumberForLookup}`
            );
          }
        } catch {
          // ignore invalid overlay JSON
        }
      }
    }

    const allData = await this.getService<DidService>().getByNumber({
      didNumber: didNumberForLookup,
      inboundCaller: inboundcaller,
      inboundChannel: inboundchannel,
    });

    // Service returns {} when DID not found or no agent bound; {} is truthy so we must check for agent
    if (!allData?.agent) {
      return new NotFoundException();
    }

    const { agent, functions, stt, tts, llm, callID, did } = allData as {
      agent: AgentEntity;
      functions: FuncEntity[];
      stt?: SttEntity | null;
      tts?: TtsEntity | null;
      llm?: LlmEntity | null;
      callID: string;
      did: DidEntity;
    };

    if (!stt || !tts || !llm) {
      const missing = [
        !stt && 'STT (speech-to-text)',
        !tts && 'TTS (text-to-speech)',
        !llm && 'LLM',
      ]
        .filter(Boolean)
        .join(', ');
      const agentIds = {
        sttId: agent.sttId ?? null,
        ttsId: agent.ttsId ?? null,
        llmId: agent.llmId ?? null,
      };
      const resolved = {
        stt: stt ? { id: stt.id } : null,
        tts: tts ? { id: tts.id } : null,
        llm: llm ? { id: llm.id } : null,
      };
      this.logger.warn(
        `Agent voice configuration is incomplete. didNumber=${didNumber} agentId=${agent.id}. ` +
          `Missing: ${missing}. Agent IDs: ${JSON.stringify(agentIds)}. Resolved: ${JSON.stringify(resolved)}.`
      );
      throw new BadRequestException(
        `Agent voice configuration is incomplete. Missing: ${missing}. Please configure the agent's STT, TTS, and LLM in the dashboard.`
      );
    }

    const ttsAlter = {};
    const provider = tts.provider;
    if (provider === TtsProvider.DEEP_GRAM) {
      ttsAlter[provider.toLowerCase()] = {
        name: tts.speaker,
      };
    } else if (provider === TtsProvider.ELEVEN_LABS) {
      ttsAlter[provider] = {
        voiceId: tts.speaker,
      };
    }

    let context = agent.context ?? '';
    let greeting: string | undefined;
    let recordingMetadata: Record<string, string> = {
      direction: room_name ? 'outbound' : 'inbound',
      fromNumber: room_name ? '' : inboundcaller || '',
      toNumber: room_name ? '' : didNumberForLookup,
      custName: '',
      agentName: '',
    };

    if (room_name) {
      const overlayRaw = await this.redisProvider.get({
        key: `outbound_context:${room_name}`,
      });
      if (typeof overlayRaw === 'string') {
        try {
          const overlay = JSON.parse(overlayRaw) as OutboundOverlayInput;
          recordingMetadata = {
            direction: overlay.direction || 'outbound',
            fromNumber: overlay.fromNumber || '',
            toNumber: overlay.toNumber || '',
            custName: overlay.custName || overlay.name || '',
            agentName: overlay.agentName || '',
          };
          const {
            context: merged,
            applied,
            payload,
          } = buildOutboundContextOverlay(context, overlay);
          if (applied) {
            context = merged;
            greeting = payload.resolvedIntro || undefined;
            this.logger.log(
              `[outbound context] room_name=${room_name} callID=${callID} ` +
                `custName=${JSON.stringify(payload.custName)} ` +
                `agentName=${JSON.stringify(payload.agentName)} ` +
                `introRaw=${JSON.stringify(payload.introRaw)} ` +
                `resolvedIntro=${JSON.stringify(payload.resolvedIntro)}`
            );
          }
        } catch {
          // ignore invalid overlay JSON
        }
      }
    }

    this.logger.log(
      `[call config] callID=${callID} context (first 500 chars): ${context.slice(0, 500)}${context.length > 500 ? '...' : ''}`
    );

    await this.redisProvider.set({
      key: callID,
      ttl: 24 * 60 * 60,
      value: JSON.stringify({
        meta: {
          functions,
          recording: recordingMetadata,
          ...(greeting ? { greeting } : {}),
          voice: {
            stt: {
              deepgram: {
                languageCode: stt.language,
                encoding: stt.encoding,
                model: stt.model,
              },
            },
            tts: {
              provider: tts.provider.toLowerCase(),
              sampleRate: tts.sampleRate,
              encoding: tts.encoding,
              deepgram: {
                name: tts.speaker,
              },
              ...ttsAlter,
            },
            llm: {
              provider: llm.slug,
              url: llm.url,
              parameters: {
                frequency_penalty: llm.parameters?.frequencyPenalty ?? 0,
                presence_penalty: llm.parameters?.presencePenalty ?? 0,
                temperature: llm.parameters?.temperature ?? 0,
                max_tokens: llm.parameters?.maxTokens ?? 1000,
                top_p: llm.parameters?.top ?? 1,
                model: llm.parameters?.model ?? '',
                apiKey: llm.parameters?.apiKey ?? '',
              },
            },
          },
        },
        context,
      }),
    });

    try {
      await this.callInfoService.create({
        callId: callID,
        data: { recording: recordingMetadata },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Failed to persist recording metadata for callID=${callID}: ${message}`);
    }

    return new GetDidWithQueryResponse({ callID, did });
  }

  @Get(':id')
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetDidResponse> {
    const did = await this.getModelById(id);

    return new GetDidResponse(did);
  }

  @Get()
  @Permission(['authenticated'])
  public async getAll(): Promise<GetDidsResponse[]> {
    // TODO: we need pagination here and probably for all getAll endpoints in other controllers
    const dids = await this.getAllModels();
    const agents = await this.agentService.findAll({});

    const directInwardDialing = await Promise.all(
      dids?.map((didItem) => {
        const isBound = agents.some((agent) => agent.didId === didItem.id);

        return {
          ...didItem,
          isBound,
        };
      })
    );

    return GetDidsResponse.all(directInwardDialing);
  }

  @Delete(':id')
  @Permission(['authenticated'])
  public async remove(@Param('id') id: string): Promise<DeleteGeneralResponse> {
    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }
}
