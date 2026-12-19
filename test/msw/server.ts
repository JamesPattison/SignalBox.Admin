import { setupServer } from 'msw/node';
import { handlers } from './handlers';

/** The MSW server every test runs against; unhandled requests fail the test. */
export const server = setupServer(...handlers);
