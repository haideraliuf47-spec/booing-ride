import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { RideStatus } from '../../common/enums/ride-status.enum';

export type RideDocument = Ride & Document;

@Schema({ timestamps: true })
export class Ride {
  @Prop({ required: true, index: true })
  customerId: string;

  @Prop({ default: null, index: true })
  driverId: string | null;

  @Prop({ required: true })
  pickupLocation: string;

  @Prop({ required: true })
  dropLocation: string;

  @Prop({ enum: Object.values(RideStatus), default: RideStatus.REQUESTED, index: true })
  status: RideStatus;

  @Prop({ default: 10.0 })
  fare: number;
}

export const RideSchema = SchemaFactory.createForClass(Ride);

// Supports RidesService.getCustomerRides (sorted by newest first per customer)
RideSchema.index({ customerId: 1, createdAt: -1 });
// Supports RidesService.getAvailableRides (oldest REQUESTED ride first)
RideSchema.index({ status: 1, createdAt: 1 });
// Supports RidesService.getCompletedRidesByDriver
RideSchema.index({ driverId: 1, status: 1 });
