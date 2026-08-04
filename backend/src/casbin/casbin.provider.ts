import { Provider } from '@nestjs/common';
import { newEnforcer, Enforcer } from 'casbin';
import * as path from 'path';

export const CASBIN_ENFORCER = 'CASBIN_ENFORCER';
// This provider is responsible for creating and providing an instance of the Casbin Enforcer. It uses the newEnforcer function from the casbin library to create an enforcer based on the specified model and policy files. The model file defines the access control model, while the policy file contains the access control rules.
export const CasbinEnforcerProvider: Provider = {
  provide: CASBIN_ENFORCER,
  useFactory: async (): Promise<Enforcer> => {
    const modelPath = path.join(process.cwd(), 'src', 'config', 'rbac_model.conf');
    const policyPath = path.join(process.cwd(), 'src', 'config', 'policy.csv');
    const enforcer = await newEnforcer(modelPath, policyPath);
    return enforcer;
  },
};
