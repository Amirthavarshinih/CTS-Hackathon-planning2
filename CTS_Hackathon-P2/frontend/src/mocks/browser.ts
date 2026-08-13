import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

// MSW worker for browser environments.
// Start it in main.tsx conditionally: import.meta.env.VITE_USE_MOCKS === 'true'
// When VITE_USE_MOCKS=false and VITE_API_BASE_URL points to FastAPI,
// this file is never imported — zero component code changes required.
export const worker = setupWorker(...handlers);
