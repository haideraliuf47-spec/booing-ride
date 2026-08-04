import { SetMetadata } from '@nestjs/common';

export const CASBIN_PERMISSION_KEY = 'casbin_permission';

// This interface defines the structure of the metadata that will be used in the CasbinPermission decorator. It includes the resource and action properties, which are required for permission checks.
export interface CasbinPermissionMetadata {
  resource: string;
  action: string;
}

export const CasbinPermission = (resource: string, action: string) =>
  SetMetadata(CASBIN_PERMISSION_KEY, { resource, action });
