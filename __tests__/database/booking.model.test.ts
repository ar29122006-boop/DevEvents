import mongoose from 'mongoose';
import Booking, { IBooking } from '../../database/booking.model';
import Event, { IEvent } from '../../database/event.model';

describe('Booking Model', () => {
  let testEventId: mongoose.Types.ObjectId;

  const validBookingData = {
    email: 'test@example.com',
  };

  const validEventData = {
    title: 'Test Event',
    description: 'Test Description',
    overview: 'Test Overview',
    image: 'https://example.com/image.jpg',
    venue: 'Test Venue',
    location: 'Test Location',
    date: '2024-12-15',
    time: '10:00',
    mode: 'online',
    audience: 'Test Audience',
    agenda: ['Item 1'],
    organizer: 'Test Organizer',
    tags: ['test'],
  };

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test-db');
    }
  });

  beforeEach(async () => {
    // Create a test event for bookings
    const event = await Event.create(validEventData);
    testEventId = event._id as mongoose.Types.ObjectId;
  });

  afterEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Schema Validation', () => {
    it('should create a valid booking with all required fields', async () => {
      const booking = new Booking({
        ...validBookingData,
        eventId: testEventId,
      });
      const savedBooking = await booking.save();

      expect(savedBooking._id).toBeDefined();
      expect(savedBooking.email).toBe('test@example.com');
      expect(savedBooking.eventId.toString()).toBe(testEventId.toString());
      expect(savedBooking.createdAt).toBeDefined();
      expect(savedBooking.updatedAt).toBeDefined();
    });

    it('should fail validation when eventId is missing', async () => {
      const booking = new Booking({ email: 'test@example.com' });
      
      await expect(booking.save()).rejects.toThrow();
    });

    it('should fail validation when email is missing', async () => {
      const booking = new Booking({ eventId: testEventId });
      
      await expect(booking.save()).rejects.toThrow();
    });

    it('should fail validation with invalid eventId format', async () => {
      const booking = new Booking({
        eventId: 'invalid-id' as any,
        email: 'test@example.com',
      });
      
      await expect(booking.save()).rejects.toThrow();
    });
  });

  describe('Email Validation', () => {
    it('should accept valid email addresses', async () => {
      const validEmails = [
        'test@example.com',
        'user.name@example.com',
        'user+tag@example.co.uk',
        'user_name@example-domain.com',
      ];

      for (const email of validEmails) {
        const booking = new Booking({
          eventId: testEventId,
          email,
        });
        const savedBooking = await booking.save();
        
        expect(savedBooking.email).toBe(email.toLowerCase());
        await Booking.deleteOne({ _id: savedBooking._id });
      }
    });

    it('should fail validation with invalid email format', async () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'user@',
        'user@.com',
        'user..name@example.com',
        'user@domain..com',
      ];

      for (const email of invalidEmails) {
        const booking = new Booking({
          eventId: testEventId,
          email,
        });
        
        await expect(booking.save()).rejects.toThrow();
      }
    });

    it('should convert email to lowercase', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'TEST@EXAMPLE.COM',
      });
      const savedBooking = await booking.save();
      
      expect(savedBooking.email).toBe('test@example.com');
    });

    it('should trim whitespace from email', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: '  test@example.com  ',
      });
      const savedBooking = await booking.save();
      
      expect(savedBooking.email).toBe('test@example.com');
    });

    it('should accept email with special characters', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: "user.name+tag@example.com",
      });
      const savedBooking = await booking.save();
      
      expect(savedBooking.email).toBe('user.name+tag@example.com');
    });

    it('should accept email with numbers', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'user123@example456.com',
      });
      const savedBooking = await booking.save();
      
      expect(savedBooking.email).toBe('user123@example456.com');
    });
  });

  describe('Pre-save Hook - Event Validation', () => {
    it('should validate that event exists before creating booking', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'test@example.com',
      });
      const savedBooking = await booking.save();
      
      expect(savedBooking).toBeDefined();
    });

    it('should fail when trying to book non-existent event', async () => {
      const fakeEventId = new mongoose.Types.ObjectId();
      const booking = new Booking({
        eventId: fakeEventId,
        email: 'test@example.com',
      });
      
      await expect(booking.save()).rejects.toThrow(/does not exist/);
    });

    it('should only validate eventId on new bookings', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      // Update email without changing eventId
      booking.email = 'newemail@example.com';
      const updatedBooking = await booking.save();
      
      expect(updatedBooking.email).toBe('newemail@example.com');
    });

    it('should validate eventId when it is modified', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      const fakeEventId = new mongoose.Types.ObjectId();
      booking.eventId = fakeEventId;
      
      await expect(booking.save()).rejects.toThrow(/does not exist/);
    });
  });

  describe('Unique Constraint', () => {
    it('should allow one booking per event per email', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      expect(booking).toBeDefined();
    });

    it('should prevent duplicate bookings for same event and email', async () => {
      await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      const duplicateBooking = new Booking({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      await expect(duplicateBooking.save()).rejects.toThrow();
    });

    it('should allow same email for different events', async () => {
      const event2 = await Event.create({
        ...validEventData,
        title: 'Second Event',
      });
      
      const booking1 = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      const booking2 = await Booking.create({
        eventId: event2._id,
        email: 'test@example.com',
      });
      
      expect(booking1).toBeDefined();
      expect(booking2).toBeDefined();
    });

    it('should allow different emails for same event', async () => {
      const booking1 = await Booking.create({
        eventId: testEventId,
        email: 'test1@example.com',
      });
      
      const booking2 = await Booking.create({
        eventId: testEventId,
        email: 'test2@example.com',
      });
      
      expect(booking1).toBeDefined();
      expect(booking2).toBeDefined();
    });
  });

  describe('Indexes', () => {
    it('should have index on eventId', async () => {
      const indexes = await Booking.collection.getIndexes();
      
      const eventIdIndexExists = Object.keys(indexes).some(key =>
        JSON.stringify(indexes[key]) === JSON.stringify([['eventId', 1]])
      );
      
      expect(eventIdIndexExists).toBe(true);
    });

    it('should have compound index on eventId and createdAt', async () => {
      const indexes = await Booking.collection.getIndexes();
      
      const compoundIndexExists = Object.keys(indexes).some(key =>
        JSON.stringify(indexes[key]) === JSON.stringify([['eventId', 1], ['createdAt', -1]])
      );
      
      expect(compoundIndexExists).toBe(true);
    });

    it('should have index on email', async () => {
      const indexes = await Booking.collection.getIndexes();
      
      const emailIndexExists = Object.keys(indexes).some(key =>
        JSON.stringify(indexes[key]) === JSON.stringify([['email', 1]])
      );
      
      expect(emailIndexExists).toBe(true);
    });

    it('should have unique compound index on eventId and email', async () => {
      const indexes = await Booking.collection.getIndexes();
      
      expect(indexes).toHaveProperty('uniq_event_email');
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt timestamp', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      expect(booking.createdAt).toBeDefined();
      expect(booking.createdAt).toBeInstanceOf(Date);
    });

    it('should automatically add updatedAt timestamp', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      expect(booking.updatedAt).toBeDefined();
      expect(booking.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt when document is modified', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      const initialUpdatedAt = booking.updatedAt;
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      booking.email = 'newemail@example.com';
      const updatedBooking = await booking.save();
      
      expect(updatedBooking.updatedAt.getTime()).toBeGreaterThan(initialUpdatedAt.getTime());
    });
  });

  describe('Relationship with Event', () => {
    it('should populate event details', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      const populatedBooking = await Booking.findById(booking._id).populate('eventId');
      
      expect(populatedBooking?.eventId).toBeDefined();
      expect((populatedBooking?.eventId as any).title).toBe('Test Event');
    });

    it('should handle cascade when event is deleted', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@example.com',
      });
      
      await Event.findByIdAndDelete(testEventId);
      
      const foundBooking = await Booking.findById(booking._id);
      expect(foundBooking).toBeDefined(); // Booking still exists but event is deleted
    });
  });

  describe('Query Operations', () => {
    beforeEach(async () => {
      await Booking.create([
        { eventId: testEventId, email: 'user1@example.com' },
        { eventId: testEventId, email: 'user2@example.com' },
        { eventId: testEventId, email: 'user3@example.com' },
      ]);
    });

    it('should find all bookings for an event', async () => {
      const bookings = await Booking.find({ eventId: testEventId });
      
      expect(bookings).toHaveLength(3);
    });

    it('should find bookings by email', async () => {
      const bookings = await Booking.find({ email: 'user1@example.com' });
      
      expect(bookings).toHaveLength(1);
      expect(bookings[0].email).toBe('user1@example.com');
    });

    it('should sort bookings by creation date', async () => {
      const bookings = await Booking.find({ eventId: testEventId }).sort({ createdAt: -1 });
      
      expect(bookings).toHaveLength(3);
      expect(bookings[0].createdAt.getTime()).toBeGreaterThanOrEqual(bookings[1].createdAt.getTime());
    });

    it('should count bookings for an event', async () => {
      const count = await Booking.countDocuments({ eventId: testEventId });
      
      expect(count).toBe(3);
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long email addresses', async () => {
      const longEmail = 'a'.repeat(50) + '@' + 'b'.repeat(50) + '.com';
      const booking = await Booking.create({
        eventId: testEventId,
        email: longEmail,
      });
      
      expect(booking.email).toBe(longEmail.toLowerCase());
    });

    it('should handle email with international characters', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'test@tëst.com',
      });
      
      expect(booking).toBeDefined();
    });
  });
});