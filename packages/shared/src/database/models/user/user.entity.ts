import { BaseModel } from '@shared/database/models/base.schema';
import { UserSchemaType } from '@shared/database/models/user/user.schema';
import { UserRole } from '@shared/enums/user-role.enum';
import * as bcrypt from 'bcryptjs';
import { Column, Entity, Index } from 'typeorm';

@Entity('users')
export class UserEntity extends BaseModel<Partial<UserSchemaType>> implements UserSchemaType {
  @Column('string')
  public firstName: string;

  @Column('string')
  public lastName: string;

  @Column('string')
  @Index('email_', { unique: true })
  public email: string;

  @Column('boolean', {
    default: false,
  })
  public isEmailVerified: boolean;

  @Column('string')
  public password: string;

  @Column({
    enum: Object.values(UserRole),
    default: UserRole.USER,
    type: 'enum',
  })
  public role: UserRole;

  @Column('string')
  public avatar: string;

  @Column('string')
  public emailVerificationToken: string;

  @Column('json', {
    default: [],
  })
  public permissions: string[];

  public getFullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  public isAdmin() {
    return [UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(this.role);
  }

  public isSuperAdmin() {
    return this.role === UserRole.SUPER_ADMIN;
  }

  public async isPasswordMatch(password: string) {
    const isMatched = await bcrypt.compare(password, this.password);

    return isMatched;
  }

  private async generateHashPassword(password: string) {
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(password, salt);

    return hash;
  }

  protected override async beforeInsert() {
    super.beforeInsert();
    this.password = await this.generateHashPassword(this.password);

    return this;
  }
}
