import { Module } from '@nestjs/common';
import { RidesModule } from '../rides/rides.module';
import { DriversService } from './drivers.service';
import { DriversController } from './drivers.controller';

@Module({
  imports: [RidesModule],
  controllers: [DriversController],
  providers: [DriversService],
})
export class DriversModule {}
