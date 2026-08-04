import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CasbinGuard } from '../casbin/casbin.guard';
import { CasbinPermission } from '../casbin/casbin-permission.decorator';
import { RidesService } from './rides.service';
import { CreateRideDto } from './dto/create-ride.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Controller('rides')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  @Post()
  @CasbinPermission('rides', 'create')
  createRide(@Request() req, @Body() dto: CreateRideDto) {
    return this.ridesService.createRide(req.user.id, dto);
  }

  @Get()
  @CasbinPermission('rides', 'read_own')
  getMyRides(@Request() req, @Query() query: PaginationQueryDto) {
    return this.ridesService.getCustomerRides(req.user.id, query.page, query.limit);
  }

  // Must be declared before :id to avoid route conflict
  @Get('available')
  @CasbinPermission('rides', 'read_available')
  getAvailableRides(@Query() query: PaginationQueryDto) {
    return this.ridesService.getAvailableRides(query.page, query.limit);
  }

  @Get(':id')
  @CasbinPermission('rides', 'read_one_own')
  getRideById(@Request() req, @Param('id') id: string) {
    return this.ridesService.getCustomerRideById(req.user.id, id);
  }

  @Patch(':id/cancel')
  @CasbinPermission('rides', 'cancel')
  cancelRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.cancelRide(req.user.id, id);
  }

  @Patch(':id/accept')
  @CasbinPermission('rides', 'accept')
  acceptRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.acceptRide(req.user.id, id);
  }

  @Patch(':id/start')
  @CasbinPermission('rides', 'start')
  startRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.startRide(req.user.id, id);
  }

  @Patch(':id/complete')
  @CasbinPermission('rides', 'complete')
  completeRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.completeRide(req.user.id, id);
  }
}
