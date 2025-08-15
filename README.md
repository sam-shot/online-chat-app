# Online Chat App

A real-time online chat application built with Test-Driven Development (TDD) principles.

## 🎯 Project Overview

This is a modern, scalable online chat application that allows users to communicate in real-time. The project follows Test-Driven Development methodology to ensure high code quality, maintainability, and reliability.

## 🚀 Features (MVP)

- User authentication (sign up, login, logout)
- Real-time messaging
- Multiple chat rooms
- User presence indicators (online/offline status)
- Message history
- Responsive design for mobile and desktop

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js / Vue.js / Angular (TBD)
- **Real-time Communication**: Socket.io-client / WebSockets
- **State Management**: Redux / Vuex / NgRx (TBD)
- **Testing**: Jest, React Testing Library / Vue Test Utils
- **UI Framework**: Material-UI / Tailwind CSS (TBD)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js / NestJS (TBD)
- **Real-time**: Socket.io / WebSockets
- **Database**: PostgreSQL / MongoDB (TBD)
- **Authentication**: JWT
- **Testing**: Jest, Supertest

### DevOps & Tools
- **Version Control**: Git & GitHub
- **CI/CD**: GitHub Actions
- **Code Quality**: ESLint, Prettier
- **Testing**: Jest, Cypress (E2E)
- **Documentation**: JSDoc / TypeDoc

## 📋 Development Methodology

### Test-Driven Development (TDD)

This project strictly follows TDD principles:

1. **Red**: Write a failing test first
2. **Green**: Write minimal code to make the test pass
3. **Refactor**: Improve the code while keeping tests green

#### Testing Strategy

- **Unit Tests**: For individual functions and components
- **Integration Tests**: For API endpoints and component interactions
- **End-to-End Tests**: For critical user workflows
- **Performance Tests**: For real-time messaging capabilities

#### Test Coverage Goals
- Minimum 80% code coverage
- 100% coverage for critical business logic
- All new features must include tests before implementation

## 🏗️ Project Structure

```
online-chat-app/
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── services/      # API services
│   │   ├── store/         # State management
│   │   ├── utils/         # Utility functions
│   │   └── tests/         # Test files
│   └── package.json
├── server/                 # Backend application
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── models/        # Data models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── middleware/    # Custom middleware
│   │   ├── utils/         # Utility functions
│   │   └── tests/         # Test files
│   └── package.json
├── shared/                 # Shared types/interfaces
├── docs/                   # Documentation
├── .github/               # GitHub Actions workflows
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml      # Docker configuration
├── .gitignore
├── README.md
└── package.json           # Root package.json for scripts

```

## 🚦 Getting Started

### Prerequisites

- Node.js (v16+ recommended)
- npm or yarn
- Git
- Database (PostgreSQL/MongoDB)

### Installation

1. Clone the repository
```bash
git clone https://github.com/[your-username]/online-chat-app.git
cd online-chat-app
```

2. Install dependencies
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install
```

3. Set up environment variables
```bash
# Create .env files in both client and server directories
cp .env.example .env
```

4. Run tests
```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

5. Start development servers
```bash
# Start both client and server
npm run dev

# Or start separately
npm run dev:client
npm run dev:server
```

## 🧪 Testing Guidelines

### Writing Tests

1. Always write tests before implementing features
2. Follow the AAA pattern (Arrange, Act, Assert)
3. Keep tests focused and isolated
4. Use descriptive test names
5. Mock external dependencies

### Running Tests

```bash
# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm run test:coverage
```

## 📝 Git Workflow

1. Create a feature branch from `main`
2. Write failing tests for the new feature
3. Implement the feature to make tests pass
4. Refactor if needed
5. Ensure all tests pass
6. Create a pull request with description
7. Code review and merge

### Branch Naming Convention
- `feature/description` - New features
- `fix/description` - Bug fixes
- `test/description` - Test additions/improvements
- `docs/description` - Documentation updates

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

Types: feat, fix, test, docs, refactor, style, chore

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Write tests first (TDD)
4. Implement your feature
5. Ensure all tests pass
6. Commit your changes
7. Push to your branch
8. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Contact

Project Link: [https://github.com/[your-username]/online-chat-app](https://github.com/[your-username]/online-chat-app)

## 🔄 Development Status

🚧 **Current Phase**: Initial Setup & MVP Planning

See [Issues](https://github.com/[your-username]/online-chat-app/issues) for current tasks and roadmap.
