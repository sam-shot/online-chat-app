// Test setup file for server tests
require('dotenv').config({ path: '.env.test' });

// Set test environment
process.env.NODE_ENV = 'test';

// Increase test timeout for integration tests
jest.setTimeout(10000);

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
  log: jest.fn(),
};

// Global test utilities
global.testUtils = {
  // Generate random test data
  generateRandomEmail: () => `test${Math.random().toString(36).substring(7)}@example.com`,
  generateRandomUsername: () => `user${Math.random().toString(36).substring(7)}`,
  generateRandomRoomName: () => `room${Math.random().toString(36).substring(7)}`,
  
  // Wait utility for async operations
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Create test user data
  createTestUser: () => ({
    email: `test${Math.random().toString(36).substring(7)}@example.com`,
    username: `user${Math.random().toString(36).substring(7)}`,
    password: 'Test123!@#',
  }),
  
  // Create test message data
  createTestMessage: () => ({
    content: `Test message ${Date.now()}`,
    timestamp: new Date().toISOString(),
  }),
};

// Clean up after all tests
afterAll(async () => {
  // Close any open handles
  await new Promise(resolve => setTimeout(() => resolve(), 500));
});
