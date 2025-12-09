# typed-envs

Auto-generate typed, validated configuration from `.env` files for NestJS, Express, Fastify, and more.

## Why typed-envs?

Stop writing boilerplate for environment variables! `typed-envs` automatically:

- ✅ **Generates TypeScript types** from your `.env` file
- ✅ **Creates validation schemas** (Zod, Joi, class-validator)
- ✅ **Builds framework-specific config** (NestJS ConfigService, Express config)
- ✅ **Detects 10 types intelligently** (string, number, boolean, url, email, port, json, array, path, duration)
- ✅ **Groups related variables** (database, jwt, redis, etc.)
- ✅ **Generates `.env.example`** automatically

## Installation

```bash
# Install typed-envs
npm install -D typed-envs

# Install required dependencies based on your choice:

# For Zod (recommended)
npm install zod dotenv

# For Joi
npm install joi dotenv

# For class-validator (NestJS)
npm install class-validator class-transformer dotenv
```

**Note:** You need to install the validation library (`zod`, `joi`, or `class-validator`) and `dotenv` in your project. These are peer dependencies.

## Quick Start

### 1. Create your `.env` file

```bash
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://localhost:5432/mydb
DATABASE_PORT=5432

# JWT
JWT_SECRET=supersecretkey123
JWT_EXPIRES_IN=7d
```

### 2. Generate config

```bash
npx typed-envs init --framework express --validator zod
```

### 3. Use in your app

#### Express / Fastify

```typescript
import { config } from './config/config';

app.listen(config.app.port, () => {
  console.log(`Server running on port ${config.app.port}`);
});

// Full type safety and autocomplete!
const dbUrl = config.database.url;  // ✅ Typed as string
const jwtSecret = config.jwt.secret; // ✅ Validated on startup
```

#### NestJS

```typescript
// app.module.ts
import { ConfigModule } from './config/config.module';

@Module({
  imports: [ConfigModule],
})
export class AppModule {}

// any.service.ts
import { AppConfigService } from './config/config.service';

@Injectable()
export class UserService {
  constructor(private config: AppConfigService) {}

  getJwtConfig() {
    return {
      secret: this.config.jwt.secret,      // ✅ Type-safe
      expiresIn: this.config.jwt.expiresIn // ✅ Autocomplete works
    };
  }
}
```

## Features

### 🎯 Smart Type Detection

`typed-envs` automatically detects 10 types from variable names and values:

| Variable | Detected Type | Validation |
|----------|--------------|------------|
| `PORT=3000` | `port` | Number, 1-65535 |
| `DATABASE_URL=postgresql://...` | `url` | Valid URL |
| `ADMIN_EMAIL=admin@example.com` | `email` | Valid email |
| `ENABLE_CACHE=true` | `boolean` | true/false |
| `MAX_RETRIES=5` | `number` | Number |
| `API_KEY=secret123` | `string` | String |
| `FIREBASE_CONFIG={"key":"val"}` | `json` | Valid JSON, auto-parsed |
| `ALLOWED_ORIGINS=url1,url2,url3` | `array` | CSV to string[] |
| `UPLOAD_PATH=./uploads` | `path` | File/directory path |
| `CACHE_TTL=1h` | `duration` | Time format (1h, 30m, 7d) |

### 📦 Framework Support

- **Express** - Simple config object with validation
- **NestJS** - Full ConfigModule + ConfigService + validation
- **Fastify** - Same as Express (compatible)

### ✨ Validation Libraries

- **Zod** (recommended) - Modern, TypeScript-first
- **Joi** - Battle-tested, widely used
- **class-validator** - NestJS native (with class-transformer)

### 🔄 Regenerate Anytime

```bash
# After updating .env, regenerate config
npx typed-envs generate
```

## CLI Commands

### `init`

Initialize typed-envs in your project:

```bash
npx typed-envs init [options]
```

**Options:**
- `-f, --framework <framework>` - Framework: `nestjs`, `express`, `fastify` (default: `express`)
- `-v, --validator <validator>` - Validator: `zod`, `joi`, `class-validator` (default: `zod`)
- `-e, --env-file <path>` - Path to .env file (default: `.env`)
- `-o, --output <path>` - Output directory (default: `./src/config`)

**Examples:**

```bash
# Express with Zod (default)
npx typed-envs init

# NestJS with Zod
npx typed-envs init --framework nestjs --validator zod

# Express with Joi
npx typed-envs init --framework express --validator joi

# NestJS with class-validator
npx typed-envs init --framework nestjs --validator class-validator
```

### `generate` (alias: `gen`)

Regenerate config files from .env:

```bash
npx typed-envs generate [options]
```

Same options as `init`.

## Generated Files

### Express + Zod

```
src/
└── config/
    └── config.ts       # Config with validation
.env.example           # Documentation
```

**config.ts:**
```typescript
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string(),
});

const env = envSchema.parse(process.env);

export type Environment = z.infer<typeof envSchema>;

export const config = {
  app: { port: env.PORT },
  database: { url: env.DATABASE_URL },
  jwt: { secret: env.JWT_SECRET },
} as const;

export type Config = typeof config;
```

### NestJS + Zod

```
src/
└── config/
    ├── config.module.ts        # ConfigModule setup
    ├── config.service.ts       # AppConfigService
    └── env.validation.ts       # Zod schema
.env.example
```

**Usage:**
```typescript
import { AppConfigService } from './config/config.service';

@Injectable()
export class MyService {
  constructor(private config: AppConfigService) {}

  doSomething() {
    const port = this.config.app.port;  // ✅ Type-safe
  }
}
```

## Comparison with Alternatives

| Feature | typed-envs | dotenv-types-generator | ts-dotenv | nest-typed-config |
|---------|-----------|----------------------|-----------|-------------------|
| Generate types | ✅ | ✅ | ❌ Manual | ❌ Manual |
| Generate validation | ✅ Auto | ❌ | ❌ Manual | ❌ Manual |
| Generate ConfigService | ✅ | ❌ | ❌ | ❌ |
| Multiple frameworks | ✅ | ❌ | ✅ | ❌ NestJS only |
| Multiple validators | ✅ | ❌ | ❌ | ⚠️ Limited |
| Smart type detection | ✅ | ❌ | ❌ | ❌ |
| .env.example | ✅ | ⚠️ Some | ❌ | ❌ |

## Roadmap

- [ ] AI-powered type detection (GPT/Claude integration)
- [ ] Watch mode (`--watch`)
- [ ] More frameworks (Koa, Hono, Bun)
- [ ] More validators (Yup, Superstruct)
- [ ] Environment-specific configs (.env.production, .env.staging)
- [ ] Migration tool (update existing configs)
- [ ] VS Code extension

## Contributing

Contributions welcome! Please open an issue or PR.

## License

MIT

## Author

Built with ❤️ for developers tired of writing env boilerplate.

---

**Star this repo if you found it useful!** ⭐
