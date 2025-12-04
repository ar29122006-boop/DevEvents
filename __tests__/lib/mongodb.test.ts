import mongoose from 'mongoose';
import connectDB from '../../lib/mongodb';

describe('MongoDB Connection', () => {
  const originalEnv = process.env.MONGODB_URI;
  const originalGlobalMongoose = global.mongoose;

  beforeEach(() => {
    // Reset the cache before each test
    if (global.mongoose) {
      global.mongoose.conn = null;
      global.mongoose.promise = null;
    }
    
    // Mock mongoose.connect
    jest.spyOn(mongoose, 'connect');
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    process.env.MONGODB_URI = originalEnv;
    
    // Close any open connections
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  afterAll(() => {
    global.mongoose = originalGlobalMongoose;
  });

  describe('Environment Variable Validation', () => {
    it('should throw error when MONGODB_URI is not defined', async () => {
      delete process.env.MONGODB_URI;
      
      await expect(connectDB()).rejects.toThrow(
        'Please define the MONGODB_URI environment variable inside .env.local'
      );
    });

    it('should not throw error when MONGODB_URI is defined', async () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
      (mongoose.connect as jest.Mock).mockResolvedValue(mongoose);
      
      await expect(connectDB()).resolves.toBeDefined();
    });
  });

  describe('Connection Caching', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
      (mongoose.connect as jest.Mock).mockResolvedValue(mongoose);
    });

    it('should create a new connection on first call', async () => {
      await connectDB();
      
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
      expect(mongoose.connect).toHaveBeenCalledWith(
        'mongodb://localhost:27017/test-db',
        { bufferCommands: false }
      );
    });

    it('should return cached connection on subsequent calls', async () => {
      const conn1 = await connectDB();
      const conn2 = await connectDB();
      
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
      expect(conn1).toBe(conn2);
    });

    it('should initialize global cache if not present', async () => {
      delete global.mongoose;
      
      await connectDB();
      
      expect(global.mongoose).toBeDefined();
      expect(global.mongoose?.conn).toBeDefined();
      expect(global.mongoose?.promise).toBeDefined();
    });

    it('should use existing global cache if present', async () => {
      global.mongoose = { conn: mongoose, promise: null };
      
      const result = await connectDB();
      
      expect(result).toBe(mongoose);
      expect(mongoose.connect).not.toHaveBeenCalled();
    });
  });

  describe('Connection Options', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
      (mongoose.connect as jest.Mock).mockResolvedValue(mongoose);
    });

    it('should pass bufferCommands: false option', async () => {
      await connectDB();
      
      expect(mongoose.connect).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ bufferCommands: false })
      );
    });

    it('should connect with correct URI', async () => {
      const testUri = 'mongodb://testhost:27017/testdb';
      process.env.MONGODB_URI = testUri;
      
      await connectDB();
      
      expect(mongoose.connect).toHaveBeenCalledWith(
        testUri,
        expect.any(Object)
      );
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
    });

    it('should reset promise cache on connection error', async () => {
      const error = new Error('Connection failed');
      (mongoose.connect as jest.Mock).mockRejectedValue(error);
      
      await expect(connectDB()).rejects.toThrow('Connection failed');
      
      expect(global.mongoose?.promise).toBeNull();
    });

    it('should allow retry after failed connection', async () => {
      const error = new Error('Connection failed');
      (mongoose.connect as jest.Mock)
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce(mongoose);
      
      // First call should fail
      await expect(connectDB()).rejects.toThrow('Connection failed');
      
      // Second call should succeed
      await expect(connectDB()).resolves.toBe(mongoose);
    });

    it('should propagate connection errors', async () => {
      const customError = new Error('Custom connection error');
      (mongoose.connect as jest.Mock).mockRejectedValue(customError);
      
      await expect(connectDB()).rejects.toThrow('Custom connection error');
    });
  });

  describe('Connection Promise Handling', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
    });

    it('should not create multiple connection promises for concurrent calls', async () => {
      let resolveConnect: (value: typeof mongoose) => void;
      const connectPromise = new Promise<typeof mongoose>((resolve) => {
        resolveConnect = resolve;
      });
      
      (mongoose.connect as jest.Mock).mockReturnValue(connectPromise);
      
      // Make concurrent calls
      const promise1 = connectDB();
      const promise2 = connectDB();
      
      // Resolve the connection
      resolveConnect!(mongoose);
      
      const [result1, result2] = await Promise.all([promise1, promise2]);
      
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
      expect(result1).toBe(result2);
    });

    it('should wait for existing connection promise', async () => {
      const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
      
      (mongoose.connect as jest.Mock).mockImplementation(async () => {
        await delay(100);
        return mongoose;
      });
      
      const start = Date.now();
      const promise1 = connectDB();
      const promise2 = connectDB();
      
      await Promise.all([promise1, promise2]);
      const duration = Date.now() - start;
      
      // Both should wait for the same connection
      expect(duration).toBeLessThan(150); // Not 200ms (which would be 2x100ms)
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
    });
  });

  describe('Connection State', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
      (mongoose.connect as jest.Mock).mockResolvedValue(mongoose);
    });

    it('should return existing connection if already connected', async () => {
      // Simulate already connected state
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 1,
        writable: true,
        configurable: true,
      });
      
      global.mongoose = { conn: mongoose, promise: null };
      
      const result = await connectDB();
      
      expect(result).toBe(mongoose);
      expect(mongoose.connect).not.toHaveBeenCalled();
    });
  });

  describe('Integration Scenarios', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test-db';
      (mongoose.connect as jest.Mock).mockResolvedValue(mongoose);
    });

    it('should handle hot reload scenario in development', async () => {
      // First load
      const conn1 = await connectDB();
      
      // Simulate hot reload by clearing connection but keeping cache
      const cachedPromise = global.mongoose?.promise;
      
      // Second load should use cache
      const conn2 = await connectDB();
      
      expect(conn1).toBe(conn2);
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple modules connecting simultaneously', async () => {
      const connections = await Promise.all([
        connectDB(),
        connectDB(),
        connectDB(),
      ]);
      
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
      expect(connections[0]).toBe(connections[1]);
      expect(connections[1]).toBe(connections[2]);
    });
  });
});