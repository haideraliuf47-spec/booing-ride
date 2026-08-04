import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  RevokedToken,
  RevokedTokenDocument,
} from './schemas/revoked-token.schema';

@Injectable()
export class TokenRevocationService {
  constructor(
    @InjectModel(RevokedToken.name)
    private readonly revokedTokenModel: Model<RevokedTokenDocument>,
  ) {}

  async revoke(jti: string, expiresAt: Date): Promise<void> {
    await this.revokedTokenModel.updateOne(
      { jti },
      { jti, expiresAt },
      { upsert: true },
    );
  }

  async isRevoked(jti: string): Promise<boolean> {
    const found = await this.revokedTokenModel.findOne({ jti }).exec();
    return !!found;
  }
}
