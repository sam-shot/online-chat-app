// Test setup file for client tests
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { rest } from 'msw';

// Clean up after each test
afterEach(() => {
  cleanup();
  jest.clearAllMocks();
});

// Mock API server for tests
export const server = setupServer(
  // Default handlers
  rest.post('/api/auth/login', (req, res, ctx) => {
    return res(ctx.json({ token: 'mock-token', user: { id: '1', email: 'test@example.com' } }));
  }),
  rest.post('/api/auth/register', (req, res, ctx) => {
    return res(ctx.json({ id: '1', email: 'test@example.com' }));
  }),
  rest.get('/api/rooms', (req, res, ctx) => {
    return res(ctx.json([]));
  }),
  rest.get('/api/messages/:roomId', (req, res, ctx) => {
    return res(ctx.json([]));
  })
);

// Start server before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset handlers after each test
afterEach(() => server.resetHandlers());

// Clean up after all tests
afterAll(() => server.close());

// Mock WebSocket
global.WebSocket = jest.fn(() => ({
  send: jest.fn(),
  close: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Test utilities
export const testUtils = {
  // Create mock user
  createMockUser: (overrides = {}) => ({
    id: '1',
    email: 'test@example.com',
    username: 'testuser',
    isOnline: true,
    ...overrides,
  }),

  // Create mock message
  createMockMessage: (overrides = {}) => ({
    id: '1',
    content: 'Test message',
    userId: '1',
    roomId: '1',
    timestamp: new Date().toISOString(),
    ...overrides,
  }),

  // Create mock room
  createMockRoom: (overrides = {}) => ({
    id: '1',
    name: 'Test Room',
    description: 'A test chat room',
    members: [],
    createdAt: new Date().toISOString(),
    ...overrides,
  }),

  // Wait for async operations
  waitFor: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
};
