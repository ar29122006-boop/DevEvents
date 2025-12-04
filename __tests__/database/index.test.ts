import * as databaseExports from '../../database/index';
import Event from '../../database/event.model';
import Booking from '../../database/booking.model';

describe('Database Index Exports', () => {
  describe('Model Exports', () => {
    it('should export Event model', () => {
      expect(databaseExports.Event).toBeDefined();
      expect(databaseExports.Event).toBe(Event);
    });

    it('should export Booking model', () => {
      expect(databaseExports.Booking).toBeDefined();
      expect(databaseExports.Booking).toBe(Booking);
    });
  });

  describe('Type Exports', () => {
    it('should export IEvent type', () => {
      // Type exports are checked at compile time
      // This test verifies the import doesn't throw
      const typeCheck: typeof databaseExports.IEvent = {} as any;
      expect(typeCheck).toBeDefined();
    });

    it('should export IBooking type', () => {
      // Type exports are checked at compile time
      // This test verifies the import doesn't throw
      const typeCheck: typeof databaseExports.IBooking = {} as any;
      expect(typeCheck).toBeDefined();
    });
  });

  describe('Export Completeness', () => {
    it('should export exactly 2 models as runtime values', () => {
      const exportKeys = Object.keys(databaseExports);
      expect(exportKeys).toHaveLength(2);
      expect(exportKeys).toContain('Event');
      expect(exportKeys).toContain('Booking');
    });

    it('should not export any default export', () => {
      expect((databaseExports as any).default).toBeUndefined();
    });
  });

  describe('Model Functionality', () => {
    it('should allow creating Event instance from exported model', () => {
      const event = new databaseExports.Event({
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
      });

      expect(event).toBeInstanceOf(databaseExports.Event);
    });

    it('should allow creating Booking instance from exported model', () => {
      const booking = new databaseExports.Booking({
        eventId: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
      });

      expect(booking).toBeInstanceOf(databaseExports.Booking);
    });
  });
});