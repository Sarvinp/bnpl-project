# BNPL Backend - Modular Architecture

A modular Node.js/Express backend with separate service modules.

## Project Structure

```
backend/
├── src/
│   ├── index.ts                    # Main server entry point
│   ├── services/                   # Service modules
│   │   ├── index.ts               # Service registry and manager
│   │   ├── database/              # Database service
│   │   │   ├── DatabaseService.ts
│   │   │   └── index.ts
│   │   ├── authentication/        # Authentication service
│   │   │   ├── AuthenticationService.ts
│   │   │   └── index.ts
│   │   ├── wallet/                # Wallet service
│   │   │   ├── WalletService.ts
│   │   │   └── index.ts
│   │   └── exchange/              # Exchange engine service
│   │       ├── ExchangeService.ts
│   │       └── index.ts
│   ├── common/                     # Shared utilities
│   │   ├── config/                # Configuration
│   │   │   └── config.ts
│   │   ├── interfaces/            # Common interfaces
│   │   │   └── IService.ts
│   │   ├── types/                 # Common types
│   │   │   └── index.ts
│   │   └── utils/                 # Utility functions
│   │       └── logger.ts
│   └── modules/                    # Feature modules (routes, controllers)
├── package.json
└── tsconfig.json
```

## Services

### 1. Database Service
- Handles MongoDB connection
- Provides database health checks
- Manages database lifecycle

### 2. Authentication Service
- JWT token generation and verification
- Password hashing (to be implemented)
- User authentication logic

### 3. Wallet Service
- Wallet creation and management
- Balance tracking
- Credit/debit operations
- Transaction history

### 4. Exchange Service
- Currency exchange rates
- Currency conversion
- Exchange fee calculation
- Multi-currency support

## Service Manager

The `ServiceManager` class handles:
- Service initialization
- Service shutdown
- Health checks
- Service lifecycle management

## Configuration

All configuration is centralized in `src/common/config/config.ts`:
- Server configuration
- Database configuration
- JWT configuration
- Service enable/disable flags

## Usage

```typescript
import { serviceManager } from './services';
import { databaseService } from './services';
import { authenticationService } from './services';
import { walletService } from './services';
import { exchangeService } from './services';

// Initialize all services
await serviceManager.initializeAll();

// Use individual services
const wallet = await walletService.createWallet('user123');
const result = await exchangeService.exchange({
  fromCurrency: 'USD',
  toCurrency: 'EUR',
  amount: 100,
});
```

## Adding New Services

1. Create a new directory in `src/services/`
2. Create a service class implementing `IService` interface
3. Export the service from `index.ts`
4. Register it in `ServiceManager` constructor
5. Add configuration in `config.ts`

## API Endpoints

- `GET /api/health` - Health check with service status
- `GET /api/data` - Sample data endpoint

