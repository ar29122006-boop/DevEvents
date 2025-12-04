import mongoose from 'mongoose';
import Event, { IEvent } from '../../database/event.model';

describe('Event Model', () => {
  // Mock data for testing
  const validEventData = {
    title: 'Tech Conference 2024',
    description: 'A comprehensive tech conference covering the latest trends',
    overview: 'Join us for an amazing tech conference',
    image: 'https://example.com/image.jpg',
    venue: 'Tech Convention Center',
    location: 'San Francisco, CA',
    date: '2024-12-15',
    time: '09:00',
    mode: 'hybrid',
    audience: 'Developers and Tech Enthusiasts',
    agenda: ['Registration', 'Keynote Speech', 'Workshop Sessions'],
    organizer: 'Tech Events Inc',
    tags: ['technology', 'conference', 'networking'],
  };

  beforeAll(async () => {
    // Connect to a test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test-db');
    }
  });

  afterEach(async () => {
    // Clean up after each test
    await Event.deleteMany({});
  });

  afterAll(async () => {
    // Disconnect from the database
    await mongoose.connection.close();
  });

  describe('Schema Validation', () => {
    it('should create a valid event with all required fields', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();

      expect(savedEvent._id).toBeDefined();
      expect(savedEvent.title).toBe(validEventData.title);
      expect(savedEvent.slug).toBe('tech-conference-2024');
      expect(savedEvent.description).toBe(validEventData.description);
      expect(savedEvent.mode).toBe(validEventData.mode);
      expect(savedEvent.tags).toEqual(validEventData.tags);
      expect(savedEvent.createdAt).toBeDefined();
      expect(savedEvent.updatedAt).toBeDefined();
    });

    it('should fail validation when title is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, title: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when description is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, description: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when overview is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, overview: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when image is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, image: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when venue is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, venue: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when location is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, location: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when date is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, date: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when time is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, time: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when mode is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, mode: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when audience is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, audience: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when agenda is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, agenda: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when organizer is missing', async () => {
      const invalidEvent = new Event({ ...validEventData, organizer: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });

    it('should fail validation when tags are missing', async () => {
      const invalidEvent = new Event({ ...validEventData, tags: undefined });
      
      await expect(invalidEvent.save()).rejects.toThrow();
    });
  });

  describe('Field Length Validation', () => {
    it('should fail when title exceeds 100 characters', async () => {
      const longTitle = 'a'.repeat(101);
      const event = new Event({ ...validEventData, title: longTitle });
      
      await expect(event.save()).rejects.toThrow();
    });

    it('should accept title with exactly 100 characters', async () => {
      const maxTitle = 'a'.repeat(100);
      const event = new Event({ ...validEventData, title: maxTitle });
      const savedEvent = await event.save();
      
      expect(savedEvent.title).toBe(maxTitle);
    });

    it('should fail when description exceeds 1000 characters', async () => {
      const longDescription = 'a'.repeat(1001);
      const event = new Event({ ...validEventData, description: longDescription });
      
      await expect(event.save()).rejects.toThrow();
    });

    it('should accept description with exactly 1000 characters', async () => {
      const maxDescription = 'a'.repeat(1000);
      const event = new Event({ ...validEventData, description: maxDescription });
      const savedEvent = await event.save();
      
      expect(savedEvent.description).toBe(maxDescription);
    });

    it('should fail when overview exceeds 500 characters', async () => {
      const longOverview = 'a'.repeat(501);
      const event = new Event({ ...validEventData, overview: longOverview });
      
      await expect(event.save()).rejects.toThrow();
    });

    it('should accept overview with exactly 500 characters', async () => {
      const maxOverview = 'a'.repeat(500);
      const event = new Event({ ...validEventData, overview: maxOverview });
      const savedEvent = await event.save();
      
      expect(savedEvent.overview).toBe(maxOverview);
    });
  });

  describe('Mode Enum Validation', () => {
    it('should accept "online" as a valid mode', async () => {
      const event = new Event({ ...validEventData, mode: 'online' });
      const savedEvent = await event.save();
      
      expect(savedEvent.mode).toBe('online');
    });

    it('should accept "offline" as a valid mode', async () => {
      const event = new Event({ ...validEventData, mode: 'offline' });
      const savedEvent = await event.save();
      
      expect(savedEvent.mode).toBe('offline');
    });

    it('should accept "hybrid" as a valid mode', async () => {
      const event = new Event({ ...validEventData, mode: 'hybrid' });
      const savedEvent = await event.save();
      
      expect(savedEvent.mode).toBe('hybrid');
    });

    it('should fail with invalid mode value', async () => {
      const event = new Event({ ...validEventData, mode: 'invalid-mode' });
      
      await expect(event.save()).rejects.toThrow();
    });
  });

  describe('Array Validation', () => {
    it('should fail when agenda is empty array', async () => {
      const event = new Event({ ...validEventData, agenda: [] });
      
      await expect(event.save()).rejects.toThrow();
    });

    it('should accept agenda with single item', async () => {
      const event = new Event({ ...validEventData, agenda: ['Single Item'] });
      const savedEvent = await event.save();
      
      expect(savedEvent.agenda).toHaveLength(1);
      expect(savedEvent.agenda[0]).toBe('Single Item');
    });

    it('should accept agenda with multiple items', async () => {
      const multipleItems = ['Item 1', 'Item 2', 'Item 3', 'Item 4'];
      const event = new Event({ ...validEventData, agenda: multipleItems });
      const savedEvent = await event.save();
      
      expect(savedEvent.agenda).toHaveLength(4);
      expect(savedEvent.agenda).toEqual(multipleItems);
    });

    it('should fail when tags is empty array', async () => {
      const event = new Event({ ...validEventData, tags: [] });
      
      await expect(event.save()).rejects.toThrow();
    });

    it('should accept tags with single item', async () => {
      const event = new Event({ ...validEventData, tags: ['single-tag'] });
      const savedEvent = await event.save();
      
      expect(savedEvent.tags).toHaveLength(1);
      expect(savedEvent.tags[0]).toBe('single-tag');
    });

    it('should accept tags with multiple items', async () => {
      const multipleTags = ['tag1', 'tag2', 'tag3'];
      const event = new Event({ ...validEventData, tags: multipleTags });
      const savedEvent = await event.save();
      
      expect(savedEvent.tags).toHaveLength(3);
      expect(savedEvent.tags).toEqual(multipleTags);
    });
  });

  describe('Slug Generation', () => {
    it('should generate slug from title automatically', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).toBe('tech-conference-2024');
    });

    it('should convert title to lowercase in slug', async () => {
      const event = new Event({ ...validEventData, title: 'UPPERCASE TITLE' });
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).toBe('uppercase-title');
    });

    it('should replace spaces with hyphens in slug', async () => {
      const event = new Event({ ...validEventData, title: 'Multiple Word Title' });
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).toBe('multiple-word-title');
    });

    it('should remove special characters from slug', async () => {
      const event = new Event({ ...validEventData, title: 'Title with $pecial @#$ Characters!' });
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).toBe('title-with-pecial-characters');
    });

    it('should remove leading and trailing hyphens from slug', async () => {
      const event = new Event({ ...validEventData, title: '  Title with spaces  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).not.toMatch(/^-|-$/);
    });

    it('should replace multiple consecutive hyphens with single hyphen', async () => {
      const event = new Event({ ...validEventData, title: 'Title    with    multiple    spaces' });
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).not.toMatch(/--+/);
    });

    it('should regenerate slug when title is modified', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();
      
      expect(savedEvent.slug).toBe('tech-conference-2024');
      
      savedEvent.title = 'Updated Conference Title';
      const updatedEvent = await savedEvent.save();
      
      expect(updatedEvent.slug).toBe('updated-conference-title');
    });

    it('should enforce unique slug constraint', async () => {
      const event1 = new Event(validEventData);
      await event1.save();
      
      const event2 = new Event({ ...validEventData, title: 'Tech Conference 2024' });
      
      await expect(event2.save()).rejects.toThrow();
    });
  });

  describe('Date Normalization', () => {
    it('should normalize date to ISO format (YYYY-MM-DD)', async () => {
      const event = new Event({ ...validEventData, date: '2024-12-15' });
      const savedEvent = await event.save();
      
      expect(savedEvent.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should handle various date formats and convert to ISO', async () => {
      const event = new Event({ ...validEventData, date: 'December 15, 2024' });
      const savedEvent = await event.save();
      
      expect(savedEvent.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should throw error for invalid date format', async () => {
      const event = new Event({ ...validEventData, date: 'invalid-date' });
      
      await expect(event.save()).rejects.toThrow('Invalid date format');
    });

    it('should handle Date object as input', async () => {
      const dateObj = new Date('2024-06-15');
      const event = new Event({ ...validEventData, date: dateObj.toISOString() });
      const savedEvent = await event.save();
      
      expect(savedEvent.date).toBe('2024-06-15');
    });
  });

  describe('Time Normalization', () => {
    it('should normalize 24-hour time format', async () => {
      const event = new Event({ ...validEventData, time: '14:30' });
      const savedEvent = await event.save();
      
      expect(savedEvent.time).toBe('14:30');
    });

    it('should convert 12-hour AM format to 24-hour', async () => {
      const event = new Event({ ...validEventData, time: '9:30 AM' });
      const savedEvent = await event.save();
      
      expect(savedEvent.time).toBe('09:30');
    });

    it('should convert 12-hour PM format to 24-hour', async () => {
      const event = new Event({ ...validEventData, time: '2:45 PM' });
      const savedEvent = await event.save();
      
      expect(savedEvent.time).toBe('14:45');
    });

    it('should handle midnight (12:00 AM) correctly', async () => {
      const event = new Event({ ...validEventData, time: '12:00 AM' });
      const savedEvent = await event.save();
      
      expect(savedEvent.time).toBe('00:00');
    });

    it('should handle noon (12:00 PM) correctly', async () => {
      const event = new Event({ ...validEventData, time: '12:00 PM' });
      const savedEvent = await event.save();
      
      expect(savedEvent.time).toBe('12:00');
    });

    it('should pad single digit hours with zero', async () => {
      const event = new Event({ ...validEventData, time: '9:30' });
      const savedEvent = await event.save();
      
      expect(savedEvent.time).toBe('09:30');
    });

    it('should throw error for invalid time format', async () => {
      const event = new Event({ ...validEventData, time: 'invalid-time' });
      
      await expect(event.save()).rejects.toThrow('Invalid time format');
    });

    it('should throw error for invalid hour values', async () => {
      const event = new Event({ ...validEventData, time: '25:30' });
      
      await expect(event.save()).rejects.toThrow('Invalid time values');
    });

    it('should throw error for invalid minute values', async () => {
      const event = new Event({ ...validEventData, time: '12:75' });
      
      await expect(event.save()).rejects.toThrow('Invalid time values');
    });
  });

  describe('String Trimming', () => {
    it('should trim whitespace from title', async () => {
      const event = new Event({ ...validEventData, title: '  Tech Conference  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.title).toBe('Tech Conference');
    });

    it('should trim whitespace from description', async () => {
      const event = new Event({ ...validEventData, description: '  Description text  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.description).toBe('Description text');
    });

    it('should trim whitespace from overview', async () => {
      const event = new Event({ ...validEventData, overview: '  Overview text  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.overview).toBe('Overview text');
    });

    it('should trim whitespace from venue', async () => {
      const event = new Event({ ...validEventData, venue: '  Venue Name  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.venue).toBe('Venue Name');
    });

    it('should trim whitespace from location', async () => {
      const event = new Event({ ...validEventData, location: '  Location Name  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.location).toBe('Location Name');
    });

    it('should trim whitespace from organizer', async () => {
      const event = new Event({ ...validEventData, organizer: '  Organizer Name  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.organizer).toBe('Organizer Name');
    });

    it('should trim whitespace from image URL', async () => {
      const event = new Event({ ...validEventData, image: '  https://example.com/image.jpg  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.image).toBe('https://example.com/image.jpg');
    });

    it('should trim whitespace from audience', async () => {
      const event = new Event({ ...validEventData, audience: '  Developers  ' });
      const savedEvent = await event.save();
      
      expect(savedEvent.audience).toBe('Developers');
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt timestamp', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();
      
      expect(savedEvent.createdAt).toBeDefined();
      expect(savedEvent.createdAt).toBeInstanceOf(Date);
    });

    it('should automatically add updatedAt timestamp', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();
      
      expect(savedEvent.updatedAt).toBeDefined();
      expect(savedEvent.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt when document is modified', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();
      const initialUpdatedAt = savedEvent.updatedAt;
      
      // Wait a bit to ensure timestamp changes
      await new Promise(resolve => setTimeout(resolve, 100));
      
      savedEvent.title = 'Updated Title';
      const updatedEvent = await savedEvent.save();
      
      expect(updatedEvent.updatedAt.getTime()).toBeGreaterThan(initialUpdatedAt.getTime());
    });

    it('should not change createdAt when document is updated', async () => {
      const event = new Event(validEventData);
      const savedEvent = await event.save();
      const initialCreatedAt = savedEvent.createdAt;
      
      savedEvent.title = 'Updated Title';
      const updatedEvent = await savedEvent.save();
      
      expect(updatedEvent.createdAt.getTime()).toBe(initialCreatedAt.getTime());
    });
  });

  describe('Indexes', () => {
    it('should create unique index on slug', async () => {
      const indexes = await Event.collection.getIndexes();
      
      expect(indexes).toHaveProperty('slug_1');
      expect(indexes.slug_1).toEqual([['slug', 1]]);
    });

    it('should create compound index on date and mode', async () => {
      const indexes = await Event.collection.getIndexes();
      
      const compoundIndexExists = Object.keys(indexes).some(key => 
        JSON.stringify(indexes[key]) === JSON.stringify([['date', 1], ['mode', 1]])
      );
      
      expect(compoundIndexExists).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle events with minimal valid data', async () => {
      const minimalEvent = {
        title: 'A',
        description: 'B',
        overview: 'C',
        image: 'D',
        venue: 'E',
        location: 'F',
        date: '2024-01-01',
        time: '00:00',
        mode: 'online',
        audience: 'G',
        agenda: ['H'],
        organizer: 'I',
        tags: ['J'],
      };
      
      const event = new Event(minimalEvent);
      const savedEvent = await event.save();
      
      expect(savedEvent._id).toBeDefined();
    });

    it('should handle Unicode characters in text fields', async () => {
      const unicodeEvent = {
        ...validEventData,
        title: 'Tech Conference 2024 🚀',
        description: 'Conference with émojis and spëcial çharacters',
      };
      
      const event = new Event(unicodeEvent);
      const savedEvent = await event.save();
      
      expect(savedEvent.title).toContain('🚀');
      expect(savedEvent.description).toContain('émojis');
    });

    it('should handle very long arrays', async () => {
      const longAgenda = Array.from({ length: 100 }, (_, i) => `Agenda item ${i + 1}`);
      const longTags = Array.from({ length: 50 }, (_, i) => `tag${i + 1}`);
      
      const event = new Event({
        ...validEventData,
        agenda: longAgenda,
        tags: longTags,
      });
      const savedEvent = await event.save();
      
      expect(savedEvent.agenda).toHaveLength(100);
      expect(savedEvent.tags).toHaveLength(50);
    });
  });

  describe('Query Operations', () => {
    beforeEach(async () => {
      // Seed some test data
      await Event.create([
        { ...validEventData, title: 'Event 1', mode: 'online', date: '2024-01-15' },
        { ...validEventData, title: 'Event 2', mode: 'offline', date: '2024-02-15' },
        { ...validEventData, title: 'Event 3', mode: 'hybrid', date: '2024-03-15' },
      ]);
    });

    it('should find events by mode', async () => {
      const onlineEvents = await Event.find({ mode: 'online' });
      
      expect(onlineEvents).toHaveLength(1);
      expect(onlineEvents[0].title).toBe('Event 1');
    });

    it('should find events by slug', async () => {
      const event = await Event.findOne({ slug: 'event-1' });
      
      expect(event).toBeDefined();
      expect(event!.title).toBe('Event 1');
    });

    it('should sort events by date', async () => {
      const events = await Event.find().sort({ date: 1 });
      
      expect(events).toHaveLength(3);
      expect(events[0].title).toBe('Event 1');
      expect(events[2].title).toBe('Event 3');
    });

    it('should filter events by tag', async () => {
      const events = await Event.find({ tags: { $in: ['technology'] } });
      
      expect(events.length).toBeGreaterThan(0);
    });
  });
});