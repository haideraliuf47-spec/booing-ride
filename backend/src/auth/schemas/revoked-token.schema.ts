import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RevokedTokenDocument = RevokedToken & Document;

@Schema()
export class RevokedToken {
  @Prop({ required: true, unique: true })
  jti: string;

  @Prop({ required: true })
  expiresAt: Date;
}

export const RevokedTokenSchema = SchemaFactory.createForClass(RevokedToken);

// TTL index: MongoDB removes the document once the clock passes `expiresAt`,
// so revocation records are cleaned up automatically at token expiry time.
RevokedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
