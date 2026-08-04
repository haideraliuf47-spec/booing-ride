import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Enforcer } from 'casbin';
import { CASBIN_ENFORCER } from './casbin.provider';
import {
  CASBIN_PERMISSION_KEY,
  CasbinPermissionMetadata,
} from './casbin-permission.decorator';

@Injectable()
export class CasbinGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(CASBIN_ENFORCER) private readonly enforcer: Enforcer,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission =
      this.reflector.getAllAndOverride<CasbinPermissionMetadata>(
        CASBIN_PERMISSION_KEY,
        [context.getHandler(), context.getClass()],
      );

    if (!permission) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.role) {
      throw new ForbiddenException('User role not found');
    }

    const { resource, action } = permission;
    const allowed = await this.enforcer.enforce(user.role, resource, action);

    if (!allowed) {
      throw new ForbiddenException(
        `Role ${user.role} is not permitted to perform '${action}' on '${resource}'`,
      );
    }

    return true;
  }
}
