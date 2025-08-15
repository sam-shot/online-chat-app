/**
 * ChatMessage Component Test Suite
 * Following TDD approach - Writing tests before implementation
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChatMessage from './ChatMessage';
import { testUtils } from '../../../tests/setup';

describe('ChatMessage Component', () => {
  const defaultProps = {
    message: testUtils.createMockMessage(),
    currentUserId: '1',
    onEdit: jest.fn(),
    onDelete: jest.fn(),
    onReply: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Message Display', () => {
    it('should render message content', () => {
      // Act
      render(<ChatMessage {...defaultProps} />);

      // Assert
      expect(screen.getByText('Test message')).toBeInTheDocument();
    });

    it('should display sender username', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          username: 'JohnDoe',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByText('JohnDoe')).toBeInTheDocument();
    });

    it('should format and display timestamp', () => {
      // Arrange
      const timestamp = new Date('2024-01-15T10:30:00').toISOString();
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          timestamp,
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByText(/10:30/)).toBeInTheDocument();
    });

    it('should indicate if message is from current user', () => {
      // Act
      const { container } = render(<ChatMessage {...defaultProps} />);

      // Assert
      const messageElement = container.querySelector('.message');
      expect(messageElement).toHaveClass('own-message');
    });

    it('should indicate if message is from another user', () => {
      // Arrange
      const props = {
        ...defaultProps,
        currentUserId: '2',
      };

      // Act
      const { container } = render(<ChatMessage {...props} />);

      // Assert
      const messageElement = container.querySelector('.message');
      expect(messageElement).not.toHaveClass('own-message');
    });
  });

  describe('Message Status', () => {
    it('should show delivery status for sent messages', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          status: 'sent',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByTestId('check-icon')).toBeInTheDocument();
    });

    it('should show delivery status for delivered messages', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          status: 'delivered',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByTestId('double-check-icon')).toBeInTheDocument();
    });

    it('should show read status for read messages', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          status: 'read',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      const icon = screen.getByTestId('double-check-icon');
      expect(icon).toHaveClass('text-blue-500');
    });

    it('should show error indicator for failed messages', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          status: 'failed',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByTestId('error-icon')).toBeInTheDocument();
      expect(screen.getByText('Failed to send')).toBeInTheDocument();
    });
  });

  describe('Message Actions', () => {
    it('should show action menu on hover for own messages', async () => {
      // Act
      const { container } = render(<ChatMessage {...defaultProps} />);
      const messageElement = container.querySelector('.message');
      
      fireEvent.mouseEnter(messageElement);
      
      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('message-actions')).toBeVisible();
      });
    });

    it('should not show edit/delete options for other users messages', () => {
      // Arrange
      const props = {
        ...defaultProps,
        currentUserId: '2',
      };

      // Act
      const { container } = render(<ChatMessage {...props} />);
      const messageElement = container.querySelector('.message');
      
      fireEvent.mouseEnter(messageElement);

      // Assert
      expect(screen.queryByText('Edit')).not.toBeInTheDocument();
      expect(screen.queryByText('Delete')).not.toBeInTheDocument();
    });

    it('should call onEdit when edit is clicked', async () => {
      // Act
      const { container } = render(<ChatMessage {...defaultProps} />);
      const messageElement = container.querySelector('.message');
      
      fireEvent.mouseEnter(messageElement);
      
      await waitFor(() => {
        const editButton = screen.getByText('Edit');
        fireEvent.click(editButton);
      });

      // Assert
      expect(defaultProps.onEdit).toHaveBeenCalledWith(defaultProps.message);
    });

    it('should call onDelete when delete is clicked', async () => {
      // Act
      const { container } = render(<ChatMessage {...defaultProps} />);
      const messageElement = container.querySelector('.message');
      
      fireEvent.mouseEnter(messageElement);
      
      await waitFor(() => {
        const deleteButton = screen.getByText('Delete');
        fireEvent.click(deleteButton);
      });

      // Assert
      expect(defaultProps.onDelete).toHaveBeenCalledWith(defaultProps.message.id);
    });

    it('should call onReply when reply is clicked', async () => {
      // Act
      const { container } = render(<ChatMessage {...defaultProps} />);
      const messageElement = container.querySelector('.message');
      
      fireEvent.mouseEnter(messageElement);
      
      await waitFor(() => {
        const replyButton = screen.getByText('Reply');
        fireEvent.click(replyButton);
      });

      // Assert
      expect(defaultProps.onReply).toHaveBeenCalledWith(defaultProps.message);
    });
  });

  describe('Edited Messages', () => {
    it('should show edited indicator for edited messages', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          isEdited: true,
          editedAt: new Date().toISOString(),
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByText('(edited)')).toBeInTheDocument();
    });

    it('should show original content on hover for edited messages', async () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          content: 'Edited content',
          originalContent: 'Original content',
          isEdited: true,
        },
      };

      // Act
      render(<ChatMessage {...props} />);
      const editedIndicator = screen.getByText('(edited)');
      
      fireEvent.mouseEnter(editedIndicator);

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/Original: Original content/)).toBeInTheDocument();
      });
    });
  });

  describe('Reply Messages', () => {
    it('should show replied message preview', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          replyTo: {
            id: '0',
            content: 'Previous message',
            username: 'Alice',
          },
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Previous message')).toBeInTheDocument();
    });

    it('should truncate long replied messages', () => {
      // Arrange
      const longMessage = 'a'.repeat(200);
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          replyTo: {
            id: '0',
            content: longMessage,
            username: 'Alice',
          },
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      const replyContent = screen.getByTestId('reply-content');
      expect(replyContent.textContent.length).toBeLessThan(150);
      expect(replyContent.textContent).toContain('...');
    });
  });

  describe('Message Formatting', () => {
    it('should render URLs as clickable links', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          content: 'Check out https://example.com for more info',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      const link = screen.getByRole('link', { name: /example.com/i });
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('should render emoji correctly', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          content: 'Hello 😊 How are you? 👋',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByText(/Hello 😊 How are you\? 👋/)).toBeInTheDocument();
    });

    it('should preserve line breaks', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          content: 'Line 1\nLine 2\nLine 3',
        },
      };

      // Act
      const { container } = render(<ChatMessage {...props} />);

      // Assert
      const messageContent = container.querySelector('.message-content');
      expect(messageContent.innerHTML).toContain('Line 1<br>Line 2<br>Line 3');
    });

    it('should handle code blocks with syntax highlighting', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          content: '```javascript\nconst hello = "world";\nconsole.log(hello);\n```',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByTestId('code-block')).toBeInTheDocument();
      expect(screen.getByText(/const hello = "world"/)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      // Act
      const { container } = render(<ChatMessage {...defaultProps} />);

      // Assert
      const messageElement = container.querySelector('[role="article"]');
      expect(messageElement).toBeInTheDocument();
      expect(messageElement).toHaveAttribute('aria-label', expect.stringContaining('Message from'));
    });

    it('should be keyboard navigable', async () => {
      // Arrange
      const user = userEvent.setup();

      // Act
      render(<ChatMessage {...defaultProps} />);
      const messageElement = screen.getByRole('article');
      
      messageElement.focus();
      await user.keyboard('{Enter}');

      // Assert
      await waitFor(() => {
        expect(screen.getByTestId('message-actions')).toBeVisible();
      });
    });

    it('should announce message status to screen readers', () => {
      // Arrange
      const props = {
        ...defaultProps,
        message: {
          ...defaultProps.message,
          status: 'delivered',
        },
      };

      // Act
      render(<ChatMessage {...props} />);

      // Assert
      expect(screen.getByRole('status')).toHaveTextContent('Message delivered');
    });
  });
});
