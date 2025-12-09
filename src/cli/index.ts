#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { generateCommand } from './commands/generate.js';

const program = new Command();

program
  .name('typed-envs')
  .description('Auto-generate typed, validated configuration from .env files')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize typed-envs in your project')
  .option('-f, --framework <framework>', 'Framework to use (nestjs, express, fastify)', 'express')
  .option('-v, --validator <validator>', 'Validation library (zod, joi, class-validator)', 'zod')
  .option('-e, --env-file <path>', 'Path to .env file', '.env')
  .action(initCommand);

program
  .command('generate')
  .alias('gen')
  .description('Generate config files from .env')
  .option('-f, --framework <framework>', 'Framework to use (nestjs, express, fastify)', 'express')
  .option('-v, --validator <validator>', 'Validation library (zod, joi, class-validator)', 'zod')
  .option('-e, --env-file <path>', 'Path to .env file', '.env')
  .option('-o, --output <path>', 'Output directory', './src/config')
  .action(generateCommand);

program.parse();
