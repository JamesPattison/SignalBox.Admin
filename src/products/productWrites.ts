import type { components } from '../api/schema';
import type { SignalboxClient } from '../api/client';
import { unwrap } from '../api/unwrap';

/** A new product with its environments. */
export type CreateProductRequest = components['schemas']['CreateProductRequest'];
/** A new environment. */
export type CreateEnvironmentRequest = components['schemas']['CreateEnvironmentRequest'];

/** The API calls behind the product screens; each throws an `ApiRequestError` on failure. */
export const productWrites = {
  create: async (client: SignalboxClient, companyKey: string, body: CreateProductRequest) =>
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/products', { params: { path: { companyKey } }, body })),
  rename: async (client: SignalboxClient, companyKey: string, { productKey, name }: { productKey: string; name: string }) => {
    unwrap(await client.PUT('/admin/v1/companies/{companyKey}/products/{productKey}', { params: { path: { companyKey, productKey } }, body: { name } }));
  },
  addEnvironment: async (client: SignalboxClient, companyKey: string, { productKey, environment }: { productKey: string; environment: CreateEnvironmentRequest }) =>
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/products/{productKey}/environments', { params: { path: { companyKey, productKey } }, body: environment })),
  renameCompany: async (client: SignalboxClient, companyKey: string, name: string) => {
    unwrap(await client.PUT('/admin/v1/companies/{companyKey}', { params: { path: { companyKey } }, body: { name } }));
  },
};
