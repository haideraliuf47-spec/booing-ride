import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserDocument } from '../users/schemas/user.schema';
import { TokenRevocationService } from './token-revocation.service';
import { isDuplicateKeyError } from '../common/utils/mongo-errors';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly tokenRevocationService: TokenRevocationService,
  ) {}

  async register(dto: RegisterDto): Promise<{ accessToken: string }> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    let user: UserDocument;
    try {
      user = await this.usersService.create(dto.email, passwordHash, dto.role);
    } catch (err) {
      // Two concurrent registrations for the same email can both pass the
      // findByEmail check above; the unique index catches the second insert.
      if (isDuplicateKeyError(err)) {
        throw new ConflictException('Email is already registered');
      }
      throw err;
    }
    return this.signToken(user);
  }

  async login(dto: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.signToken(user);
  }

  async logout(jti: string, exp: number): Promise<{ message: string }> {
    await this.tokenRevocationService.revoke(jti, new Date(exp * 1000));
    return { message: 'Logged out successfully' };
  }

  private signToken(user: UserDocument): { accessToken: string } {
    // user.id is Mongoose's virtual getter for _id.toString()
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: randomUUID(),
    };
    return { accessToken: this.jwtService.sign(payload) };
  }
}
