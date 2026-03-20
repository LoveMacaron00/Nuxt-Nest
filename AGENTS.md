# AGENTS.md

## Project Overview

This is a monorepo with two applications:
- **server/** - NestJS backend (API, authentication, business logic)
- **client/** - Nuxt.js frontend (Vue 3 with Vuetify)

## Commands

### Server (NestJS)

```bash
# Development
cd server
npm run start:dev          # Start with watch mode
npm run start:debug        # Debug mode with watch

# Production
npm run build              # Build for production
npm run start:prod         # Run built application

# Code Quality
npm run lint               # Lint and fix with ESLint
npm run format             # Format with Prettier

# Testing
npm run test               # Run all tests
npm run test:watch         # Run tests in watch mode
npm run test:cov           # Run with coverage
npm run test:e2e           # End-to-end tests
npm run test -- --testPathPattern=users.service.spec.ts  # Single test file
```

### Client (Nuxt)

```bash
# Development
cd client
npm run dev                # Start development server

# Production
npm run build              # Build for production
npm run generate           # Generate static site
npm run preview            # Preview production build
```

## Code Style Guidelines

### TypeScript Conventions

- **Strict mode** is enabled with `strictNullChecks: true`
- Use **explicit types** for function parameters and return types when not obvious
- Use **interfaces** for object shapes, **types** for unions/intersections
- DTOs use **class-validator** decorators for validation

```typescript
// DTO Example (server/src/auth/dto/register.dto.ts)
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
    @IsNotEmpty()
    @IsString()
    firstName: string;
}
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Classes | PascalCase | `AuthService`, `UserEntity` |
| Files | kebab-case | `users.service.ts`, `register.dto.ts` |
| Variables/Functions | camelCase | `findByEmail`, `isActive` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| DTOs | PascalCase with suffix | `RegisterDto`, `CreateUserDto` |
| Entities | PascalCase | `User`, `Todo` |

### Imports

**Server:**
```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
```

- Group imports: external packages → internal modules → relative imports
- Use **barrel exports** (index.ts) for module public APIs

**Client:**
```typescript
// Vue composables auto-imported
// Use #app alias for internal imports
```

### NestJS Patterns

**Services:**
```typescript
@Injectable()
export class UsersService {
  constructor(private readonly usersService: UsersService) {}
  
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }
}
```

**Controllers:**
```typescript
@Controller('users')
export class UsersController {
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }
}
```

**Entities (TypeORM):**
```typescript
@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    email: string;

    @Column({ default: true })
    isActive: boolean;
}
```

### Error Handling

- Use NestJS built-in exceptions: `BadRequestException`, `UnauthorizedException`, `NotFoundException`
- Provide descriptive error messages
- Validate DTOs with class-validator (automatic via ValidationPipe)

```typescript
// Service-level error handling
if (!user) {
  throw new UnauthorizedException('Invalid credentials');
}
```

### Formatting

Prettier config (`.prettierrc`):
```json
{
  "singleQuote": true,
  "trailingComma": "all"
}
```

- Use **2 spaces** for indentation in NestJS
- Add **semicolons** at statement ends
- Use **async/await** over raw promises

### Testing (Jest)

Test files follow naming: `*.spec.ts`

```typescript
describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

## Project Structure

```
server/
├── src/
│   ├── auth/           # Authentication module
│   │   ├── dto/        # Data transfer objects
│   │   └── auth.*.ts   # Controller, service, module
│   ├── users/          # Users module
│   ├── todos/          # Todos module
│   └── main.ts         # Application entry point
└── test/jest-e2e.json  # E2E test config

client/
├── app/
│   ├── pages/          # Route pages
│   ├── components/     # Vue components
│   ├── layouts/        # Page layouts
│   └── app.vue         # Root component
└── nuxt.config.ts      # Nuxt configuration
```

## Key Technologies

| Layer | Technology |
|-------|------------|
| Backend | NestJS, TypeORM, MySQL, JWT |
| Frontend | Nuxt 4, Vue 3, Vuetify, Pinia |
| Auth | bcryptjs, @nestjs/jwt |
| Validation | class-validator, class-transformer |
