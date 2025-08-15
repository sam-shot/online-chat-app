/**
 * Authentication Service Test Suite
 * Following TDD approach - Writing tests before implementation
 */

const AuthService = require('./auth.service');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock dependencies
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('Authentication Service', () => {
  let authService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('User Registration', () => {
    const validUserData = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'Test123!@#'
    };

    it('should create a new user with valid credentials', async () => {
      // Arrange
      const hashedPassword = 'hashed_password_123';
      bcrypt.hash.mockResolvedValue(hashedPassword);

      // Act
      const result = await authService.register(validUserData);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('email', validUserData.email);
      expect(result).toHaveProperty('username', validUserData.username);
      expect(result).not.toHaveProperty('password');
      expect(bcrypt.hash).toHaveBeenCalledWith(validUserData.password, 10);
    });

    it('should reject duplicate email addresses', async () => {
      // Arrange
      await authService.register(validUserData);

      // Act & Assert
      await expect(authService.register(validUserData))
        .rejects
        .toThrow('Email already exists');
    });

    it('should validate email format', async () => {
      // Arrange
      const invalidEmail = { ...validUserData, email: 'invalid-email' };

      // Act & Assert
      await expect(authService.register(invalidEmail))
        .rejects
        .toThrow('Invalid email format');
    });

    it('should enforce password requirements', async () => {
      // Test minimum length
      const shortPassword = { ...validUserData, password: 'Test1!' };
      await expect(authService.register(shortPassword))
        .rejects
        .toThrow('Password must be at least 8 characters');

      // Test uppercase requirement
      const noUppercase = { ...validUserData, password: 'test123!@#' };
      await expect(authService.register(noUppercase))
        .rejects
        .toThrow('Password must contain at least one uppercase letter');

      // Test number requirement
      const noNumber = { ...validUserData, password: 'TestTest!@#' };
      await expect(authService.register(noNumber))
        .rejects
        .toThrow('Password must contain at least one number');

      // Test special character requirement
      const noSpecialChar = { ...validUserData, password: 'Test12345' };
      await expect(authService.register(noSpecialChar))
        .rejects
        .toThrow('Password must contain at least one special character');
    });

    it('should hash passwords before storage', async () => {
      // Arrange
      const hashedPassword = 'hashed_password_123';
      bcrypt.hash.mockResolvedValue(hashedPassword);

      // Act
      await authService.register(validUserData);

      // Assert
      expect(bcrypt.hash).toHaveBeenCalledWith(validUserData.password, 10);
    });

    it('should send confirmation email', async () => {
      // Arrange
      const mockSendEmail = jest.spyOn(authService, 'sendConfirmationEmail');
      mockSendEmail.mockResolvedValue(true);

      // Act
      const result = await authService.register(validUserData);

      // Assert
      expect(mockSendEmail).toHaveBeenCalledWith(validUserData.email, expect.any(String));
      expect(result).toHaveProperty('confirmationSent', true);
    });
  });

  describe('User Login', () => {
    const loginCredentials = {
      email: 'test@example.com',
      password: 'Test123!@#'
    };

    beforeEach(async () => {
      // Setup: Create a user for login tests
      const hashedPassword = 'hashed_password_123';
      bcrypt.hash.mockResolvedValue(hashedPassword);
      await authService.register({
        ...loginCredentials,
        username: 'testuser'
      });
    });

    it('should authenticate valid credentials', async () => {
      // Arrange
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('valid_jwt_token');

      // Act
      const result = await authService.login(loginCredentials);

      // Assert
      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('user');
      expect(result.user).not.toHaveProperty('password');
      expect(bcrypt.compare).toHaveBeenCalled();
    });

    it('should reject invalid credentials', async () => {
      // Arrange
      bcrypt.compare.mockResolvedValue(false);

      // Act & Assert
      await expect(authService.login({
        ...loginCredentials,
        password: 'WrongPassword123!'
      }))
        .rejects
        .toThrow('Invalid credentials');
    });

    it('should generate JWT token on successful login', async () => {
      // Arrange
      bcrypt.compare.mockResolvedValue(true);
      const mockToken = 'jwt_token_123';
      jwt.sign.mockReturnValue(mockToken);

      // Act
      const result = await authService.login(loginCredentials);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          email: loginCredentials.email,
          id: expect.any(String)
        }),
        expect.any(String),
        { expiresIn: '24h' }
      );
      expect(result.token).toBe(mockToken);
    });

    it('should handle rate limiting for failed attempts', async () => {
      // Arrange
      bcrypt.compare.mockResolvedValue(false);
      const invalidCredentials = {
        ...loginCredentials,
        password: 'WrongPassword'
      };

      // Act: Attempt multiple failed logins
      for (let i = 0; i < 5; i++) {
        try {
          await authService.login(invalidCredentials);
        } catch (error) {
          // Expected to fail
        }
      }

      // Assert: 6th attempt should be rate limited
      await expect(authService.login(invalidCredentials))
        .rejects
        .toThrow('Too many failed attempts. Please try again later.');
    });
  });

  describe('Password Reset', () => {
    const userEmail = 'test@example.com';

    beforeEach(async () => {
      // Setup: Create a user
      const hashedPassword = 'hashed_password_123';
      bcrypt.hash.mockResolvedValue(hashedPassword);
      await authService.register({
        email: userEmail,
        username: 'testuser',
        password: 'Test123!@#'
      });
    });

    it('should send reset email for existing users', async () => {
      // Arrange
      const mockSendResetEmail = jest.spyOn(authService, 'sendPasswordResetEmail');
      mockSendResetEmail.mockResolvedValue(true);

      // Act
      const result = await authService.requestPasswordReset(userEmail);

      // Assert
      expect(result).toHaveProperty('message', 'Reset email sent');
      expect(mockSendResetEmail).toHaveBeenCalledWith(userEmail, expect.any(String));
    });

    it('should not reveal if email exists in system', async () => {
      // Arrange
      const nonExistentEmail = 'nonexistent@example.com';

      // Act
      const result = await authService.requestPasswordReset(nonExistentEmail);

      // Assert
      expect(result).toHaveProperty('message', 'Reset email sent');
      // Same response for both existing and non-existing emails
    });

    it('should expire reset tokens after 1 hour', async () => {
      // Arrange
      jwt.sign.mockReturnValue('reset_token_123');
      const mockVerify = jwt.verify;

      // Act
      await authService.requestPasswordReset(userEmail);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.any(Object),
        expect.any(String),
        { expiresIn: '1h' }
      );
    });

    it('should invalidate token after use', async () => {
      // Arrange
      const resetToken = 'reset_token_123';
      jwt.sign.mockReturnValue(resetToken);
      jwt.verify.mockReturnValue({ email: userEmail });
      bcrypt.hash.mockResolvedValue('new_hashed_password');

      // Act
      await authService.requestPasswordReset(userEmail);
      await authService.resetPassword(resetToken, 'NewPassword123!');

      // Assert: Token should be invalid for second use
      await expect(authService.resetPassword(resetToken, 'AnotherPassword123!'))
        .rejects
        .toThrow('Invalid or expired reset token');
    });
  });

  describe('Token Validation', () => {
    it('should validate JWT tokens', async () => {
      // Arrange
      const validToken = 'valid_jwt_token';
      const tokenPayload = { id: '123', email: 'test@example.com' };
      jwt.verify.mockReturnValue(tokenPayload);

      // Act
      const result = await authService.validateToken(validToken);

      // Assert
      expect(result).toEqual(tokenPayload);
      expect(jwt.verify).toHaveBeenCalledWith(validToken, expect.any(String));
    });

    it('should reject invalid tokens', async () => {
      // Arrange
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(authService.validateToken('invalid_token'))
        .rejects
        .toThrow('Invalid token');
    });

    it('should reject expired tokens', async () => {
      // Arrange
      jwt.verify.mockImplementation(() => {
        const error = new Error('Token expired');
        error.name = 'TokenExpiredError';
        throw error;
      });

      // Act & Assert
      await expect(authService.validateToken('expired_token'))
        .rejects
        .toThrow('Token expired');
    });
  });

  describe('Logout', () => {
    it('should invalidate the current session', async () => {
      // Arrange
      const token = 'valid_jwt_token';
      
      // Act
      const result = await authService.logout(token);

      // Assert
      expect(result).toHaveProperty('message', 'Logged out successfully');
      expect(await authService.isTokenBlacklisted(token)).toBe(true);
    });

    it('should reject blacklisted tokens', async () => {
      // Arrange
      const token = 'valid_jwt_token';
      await authService.logout(token);

      // Act & Assert
      await expect(authService.validateToken(token))
        .rejects
        .toThrow('Token has been invalidated');
    });
  });
});
