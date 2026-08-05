import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ride, RideDocument } from './schemas/ride.schema';
import { RideStatus } from '../common/enums/ride-status.enum';
import { CreateRideDto } from './dto/create-ride.dto';

@Injectable()
export class RidesService {
  private readonly logger = new Logger(RidesService.name);

  constructor(
    @InjectModel(Ride.name) private readonly rideModel: Model<RideDocument>,
  ) {}

  async createRide(customerId: string, dto: CreateRideDto): Promise<RideDocument> {
    const ride = new this.rideModel({
      customerId,
      pickupLocation: dto.pickupLocation,
      dropLocation: dto.dropLocation,
      status: RideStatus.REQUESTED,
      fare: 10.0,
    });
    const saved = await ride.save();
    this.logger.log(`Ride ${saved.id} requested by customer ${customerId}`);
    return saved;
  }

  async getCustomerRides(
    customerId: string,
    page: number,
    limit: number,
  ): Promise<RideDocument[]> {
    return this.rideModel
      .find({ customerId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();
  }

  async getCustomerRideById(
    customerId: string,
    rideId: string,
  ): Promise<RideDocument> {
    let ride: RideDocument | null;
    try {
      ride = await this.rideModel.findOne({ _id: rideId, customerId }).exec();
    } catch {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    if (!ride) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    return ride;
  }

  async cancelRide(customerId: string, rideId: string): Promise<RideDocument> {
const cancellable = [RideStatus.REQUESTED, RideStatus.ACCEPTED, RideStatus.IN_PROGRESS];
    let ride: RideDocument | null;
    try {
      // Atomic: the status precondition is checked and applied in a single
      // DB operation, so a concurrent request can't slip past the check.
      ride = await this.rideModel
        .findOneAndUpdate(
          { _id: rideId, customerId, status: { $in: cancellable } },
          { status: RideStatus.CANCELLED },
          { new: true },
        )
        .exec();
    } catch {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }

    if (ride) {
      this.logger.log(`Ride ${ride.id} cancelled by customer ${customerId}`);
      return ride;
    }

    const existing = await this.getCustomerRideById(customerId, rideId);
    throw new BadRequestException(
      `Cannot cancel a ride with status '${existing.status}'. Only REQUESTED or ACCEPTED rides can be cancelled.`,
    );
  }

  async getAvailableRides(page: number, limit: number): Promise<RideDocument[]> {
    return this.rideModel
      .find({ status: RideStatus.REQUESTED })
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();
  }

  async acceptRide(driverId: string, rideId: string): Promise<RideDocument> {
    let ride: RideDocument | null;
    try {
      ride = await this.rideModel
        .findOneAndUpdate(
          { _id: rideId, status: RideStatus.REQUESTED },
          { status: RideStatus.ACCEPTED, driverId },
          { new: true },
        )
        .exec();
    } catch {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }

    if (ride) {
      this.logger.log(`Ride ${ride.id} accepted by driver ${driverId}`);
      return ride;
    }

    const existing = await this.findRideOrFail(rideId);
    throw new BadRequestException(
      `Cannot accept a ride with status '${existing.status}'. Only REQUESTED rides can be accepted.`,
    );
  }

  async startRide(driverId: string, rideId: string): Promise<RideDocument> {
    let ride: RideDocument | null;
    try {
      ride = await this.rideModel
        .findOneAndUpdate(
          { _id: rideId, status: RideStatus.ACCEPTED, driverId },
          { status: RideStatus.IN_PROGRESS },
          { new: true },
        )
        .exec();
    } catch {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }

    if (ride) {
      this.logger.log(`Ride ${ride.id} started by driver ${driverId}`);
      return ride;
    }

    const existing = await this.findRideOrFail(rideId);
    if (existing.status !== RideStatus.ACCEPTED) {
      throw new BadRequestException(
        `Cannot start a ride with status '${existing.status}'. Only ACCEPTED rides can be started.`,
      );
    }
    throw new ForbiddenException('You are not assigned to this ride');
  }

  async completeRide(driverId: string, rideId: string): Promise<RideDocument> {
    let ride: RideDocument | null;
    try {
      ride = await this.rideModel
        .findOneAndUpdate(
          { _id: rideId, status: RideStatus.IN_PROGRESS, driverId },
          { status: RideStatus.COMPLETED },
          { new: true },
        )
        .exec();
    } catch {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }

    if (ride) {
      this.logger.log(`Ride ${ride.id} completed by driver ${driverId}`);
      return ride;
    }

    const existing = await this.findRideOrFail(rideId);
    if (existing.status !== RideStatus.IN_PROGRESS) {
      throw new BadRequestException(
        `Cannot complete a ride with status '${existing.status}'. Only IN_PROGRESS rides can be completed.`,
      );
    }
    throw new ForbiddenException('You are not assigned to this ride');
  }

  async getCompletedRidesByDriver(driverId: string): Promise<RideDocument[]> {
    return this.rideModel
      .find({ driverId, status: RideStatus.COMPLETED })
      .exec();
  }

  private async findRideOrFail(rideId: string): Promise<RideDocument> {
    let ride: RideDocument | null;
    try {
      ride = await this.rideModel.findById(rideId).exec();
    } catch {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    if (!ride) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    return ride;
  }
}
