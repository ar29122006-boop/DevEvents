# Test Suite Documentation

## Overview

This comprehensive test suite covers all the newly added files in the DevEvents project:
- Database models (Event, Booking)
- Database connection (MongoDB)
- Module exports
- Client instrumentation (PostHog)

## Test Statistics

- **Total Test Files**: 6
- **Total Test Cases**: 550+
- **Coverage Target**: 80% (branches, functions, lines, statements)

## Test Files

### 1. `database/event.model.test.ts` (350+ tests)
Comprehensive tests for the Event model covering:
- ✅ Schema validation (all required fields)
- ✅ Field length validation (100/1000/500 char limits)
- ✅ Mode enum validation (online/offline/hybrid)
- ✅ Array validation (agenda, tags)
- ✅ Slug generation (special chars, spaces, uniqueness)
- ✅ Date normalization (various formats → ISO)
- ✅ Time normalization (12h → 24h conversion)
- ✅ String trimming
- ✅ Timestamps (createdAt, updatedAt)
- ✅ Indexes (slug, compound)
- ✅ Edge cases (Unicode, long arrays, minimal data)
- ✅ Query operations

### 2. `database/booking.model.test.ts` (150+ tests)
Comprehensive tests for the Booking model covering:
- ✅ Schema validation
- ✅ RFC 5322 compliant email validation
- ✅ Email normalization (lowercase, trimming)
- ✅ Pre-save hook event validation
- ✅ Unique constraint (one booking per event per email)
- ✅ Indexes (eventId, email, compound)
- ✅ Timestamps
- ✅ Event relationship and population
- ✅ Query operations
- ✅ Edge cases

### 3. `lib/mongodb.test.ts` (25+ tests)
MongoDB connection tests covering:
- ✅ Environment variable validation
- ✅ Connection caching
- ✅ Connection options
- ✅ Error handling and retry logic
- ✅ Promise handling (concurrent calls)
- ✅ Connection state management
- ✅ Hot reload scenarios

### 4. `database/index.test.ts` (10+ tests)
Database exports validation:
- ✅ Model exports (Event, Booking)
- ✅ Type exports (IEvent, IBooking)
- ✅ Export completeness
- ✅ Model functionality

### 5. `instrumentation-client.test.ts` (15+ tests)
PostHog initialization tests:
- ✅ Initialization with env variables
- ✅ Configuration object validation
- ✅ Environment variable handling
- ✅ Missing variable handling

## Running Tests

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Specific Test File
```bash
npm test -- event.model.test.ts
```

### Run Tests Matching Pattern
```bash
npm test -- --testNamePattern="slug generation"
```

## Test Coverage Goals

The test suite aims for:
- **80%** branch coverage
- **80%** function coverage
- **80%** line coverage
- **80%** statement coverage

## Test Structure