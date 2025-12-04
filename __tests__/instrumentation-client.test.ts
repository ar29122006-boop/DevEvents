import posthog from 'posthog-js';

// Mock posthog-js
jest.mock('posthog-js', () => ({
  init: jest.fn(),
}));

describe('Instrumentation Client', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'test-key';
    process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://test-host.com';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.resetModules();
  });

  describe('PostHog Initialization', () => {
    it('should initialize PostHog with environment variables', () => {
      // Re-import to trigger initialization
      require('../../instrumentation-client');

      expect(posthog.init).toHaveBeenCalledWith(
        'test-key',
        expect.objectContaining({
          api_host: 'https://test-host.com',
          defaults: '2025-11-30',
        })
      );
    });

    it('should call init exactly once', () => {
      require('../../instrumentation-client');

      expect(posthog.init).toHaveBeenCalledTimes(1);
    });

    it('should pass correct configuration object', () => {
      require('../../instrumentation-client');

      expect(posthog.init).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          api_host: expect.any(String),
          defaults: expect.any(String),
        })
      );
    });

    it('should use defaults date of 2025-11-30', () => {
      require('../../instrumentation-client');

      const initCall = (posthog.init as jest.Mock).mock.calls[0];
      expect(initCall[1].defaults).toBe('2025-11-30');
    });
  });

  describe('Environment Variable Handling', () => {
    it('should handle missing NEXT_PUBLIC_POSTHOG_KEY', () => {
      delete process.env.NEXT_PUBLIC_POSTHOG_KEY;

      require('../../instrumentation-client');

      expect(posthog.init).toHaveBeenCalledWith(
        undefined,
        expect.any(Object)
      );
    });

    it('should handle missing NEXT_PUBLIC_POSTHOG_HOST', () => {
      delete process.env.NEXT_PUBLIC_POSTHOG_HOST;

      require('../../instrumentation-client');

      expect(posthog.init).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          api_host: undefined,
        })
      );
    });

    it('should use actual environment variable values', () => {
      const customKey = 'custom-posthog-key';
      const customHost = 'https://custom-host.posthog.com';
      
      process.env.NEXT_PUBLIC_POSTHOG_KEY = customKey;
      process.env.NEXT_PUBLIC_POSTHOG_HOST = customHost;

      require('../../instrumentation-client');

      expect(posthog.init).toHaveBeenCalledWith(
        customKey,
        expect.objectContaining({
          api_host: customHost,
        })
      );
    });
  });

  describe('Configuration Object', () => {
    it('should include api_host in configuration', () => {
      require('../../instrumentation-client');

      const config = (posthog.init as jest.Mock).mock.calls[0][1];
      expect(config).toHaveProperty('api_host');
    });

    it('should include defaults in configuration', () => {
      require('../../instrumentation-client');

      const config = (posthog.init as jest.Mock).mock.calls[0][1];
      expect(config).toHaveProperty('defaults');
    });

    it('should not include any unexpected properties', () => {
      require('../../instrumentation-client');

      const config = (posthog.init as jest.Mock).mock.calls[0][1];
      const expectedKeys = ['api_host', 'defaults'];
      const actualKeys = Object.keys(config);
      
      expect(actualKeys.sort()).toEqual(expectedKeys.sort());
    });
  });
});