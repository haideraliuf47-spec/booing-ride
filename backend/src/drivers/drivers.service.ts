import { Injectable } from '@nestjs/common';
import { RidesService } from '../rides/rides.service';

@Injectable()
export class DriversService {
  constructor(private readonly ridesService: RidesService) {}

  async getEarnings(
    driverId: string,
  ): Promise<{ totalEarnings: number; completedRides: number }> {
    const rides = await this.ridesService.getCompletedRidesByDriver(driverId);
    const totalEarnings = rides.reduce(
      (sum, ride) => sum + Number(ride.fare),
      0,
    );
    return {
      totalEarnings: Math.round(totalEarnings * 100) / 100,
      completedRides: rides.length,
    };
  }
}
