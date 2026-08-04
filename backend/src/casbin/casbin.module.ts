import { Global, Module } from '@nestjs/common';
import { CasbinEnforcerProvider } from './casbin.provider';
import { CasbinGuard } from './casbin.guard';

@Global()
@Module({
  providers: [CasbinEnforcerProvider, CasbinGuard],
  exports: [CasbinEnforcerProvider, CasbinGuard],
})
export class CasbinModule {}
