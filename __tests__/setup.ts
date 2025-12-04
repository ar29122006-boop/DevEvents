// Global test setup
import { jest } from '@jest/globals';

// Mock environment variables
process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
process.env.NEXT_PUBLIC_POSTHOG_KEY = 'test-posthog-key';
process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://test-posthog-host.com';

// Increase timeout for database operations
jest.setTimeout(10000);