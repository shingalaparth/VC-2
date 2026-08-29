import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiParam, ApiResponse } from '@nestjs/swagger';
import {
  AdminCreateUserDto,
  CurrentUserId,
  DeleteGeneralResponse,
  Permission,
  RestController,
  UpdateUserDto,
  UserRole,
  UserService,
} from '@repo/shared';
import { CreateUserResponse } from 'src/user/responses/create-user.response';
import { GetUserResponse } from 'src/user/responses/get-user.response';
import { GetUsersResponse } from 'src/user/responses/get-users.response';
import { UpdateUserResponse } from 'src/user/responses/update-user.response';

@Controller({ path: 'users', version: '1' })
export class UserController extends RestController {
  public constructor(userService: UserService) {
    super(userService);
  }

  @Post()
  @Permission(['elevated'])
  @ApiResponse({ description: 'creates a new user account (admin/superAdmin only)' })
  public async create(@Body() payload: AdminCreateUserDto): Promise<CreateUserResponse> {
    const user = await this.getService<UserService>().createByAdmin(payload);

    return new CreateUserResponse(user);
  }

  @Put(':id')
  @ApiParam({ name: 'id', description: 'user id' })
  @ApiResponse({ description: 'updates an existent user' })
  @Permission(['authenticated'])
  public async update(
    @Param('id') id: string,
    @Body() payload: Partial<UpdateUserDto>
  ): Promise<UpdateUserResponse> {
    const { isUpdated, updatedModel } = await this.updateModel(id, payload);

    return new UpdateUserResponse({ isUpdated, ...updatedModel });
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'user id' })
  @ApiResponse({ description: 'deletes a user account (admin/superAdmin only)' })
  @Permission(['elevated'])
  public async remove(
    @Param('id') id: string,
    @CurrentUserId() currentUserId: string
  ): Promise<DeleteGeneralResponse> {
    if (id === currentUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }

    const { isDeleted } = await this.removeModelById(id);

    return new DeleteGeneralResponse({ isDeleted });
  }

  @Get('me')
  @Permission(['authenticated'])
  @ApiResponse({ description: 'get current logged-in user by session data' })
  public async getCurrentUser(@CurrentUserId() id: string): Promise<GetUserResponse> {
    const user = await this.getModelById(id);

    return new GetUserResponse(user);
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'user id' })
  @ApiResponse({ description: 'get a user by id' })
  @Permission(['authenticated'])
  public async getById(@Param('id') id: string): Promise<GetUserResponse> {
    const user = await this.getModelById(id);

    return new GetUserResponse(user);
  }

  @Get()
  @Permission(['authenticated'])
  @ApiResponse({ description: 'get all users' })
  public async getAll(@Query() { role }: { role?: UserRole }): Promise<GetUsersResponse[]> {
    let users = [];

    if (role) {
      users = await this.getService<UserService>().getAllOfRole(role);
    } else {
      users = await this.getAllModels();
    }

    return GetUsersResponse.all(users);
  }
}
