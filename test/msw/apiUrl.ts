/** The API base URL the tests run the client against. */
export const TestApiUrl = 'http://localhost:5080';

/** The Demo `dev` environment's admin routes. */
export const DemoDev = `${TestApiUrl}/admin/v1/companies/demo/products/demo/environments/dev`;

/** The Demo `prod` environment's admin routes. Production requires confirmation. */
export const DemoProd = `${TestApiUrl}/admin/v1/companies/demo/products/demo/environments/prod`;
