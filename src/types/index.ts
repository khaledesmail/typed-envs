export type Framework = 'nestjs' | 'express' | 'fastify';
export type Validator = 'zod' | 'joi' | 'class-validator';

export interface CommandOptions {
  framework: Framework;
  validator: Validator;
  envFile: string;
  output?: string;
}

export interface EnvVariable {
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'url' | 'email' | 'port' | 'json' | 'array' | 'path' | 'duration';
  required: boolean;
  description?: string;
}

export interface ParsedEnv {
  variables: EnvVariable[];
  groups: Record<string, EnvVariable[]>;
}

export interface GeneratorOptions {
  framework: Framework;
  validator: Validator;
  parsedEnv: ParsedEnv;
  outputDir: string;
}
