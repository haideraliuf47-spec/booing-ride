import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CasbinGuard } from '../casbin/casbin.guard';
import { CasbinPermission } from '../casbin/casbin-permission.decorator';
import { DriversService } from './drivers.service';

@Controller('drivers')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get('earnings')
  @CasbinPermission('earnings', 'read')
  getEarnings(@Request() req) {
    return this.driversService.getEarnings(req.user.id);
  }
}
