import type { GeneratorOptions } from '../types/index.js';
import { BaseGenerator } from './base-generator.js';
import { ExpressGenerator } from './express-generator.js';
import { NestjsGenerator } from './nestjs-generator.js';

export class GeneratorFactory {
  static create(options: GeneratorOptions): BaseGenerator {
    switch (options.framework) {
      case 'nestjs':
        return new NestjsGenerator(options);
      case 'express':
      case 'fastify':
        return new ExpressGenerator(options);
      default:
        throw new Error(`Unsupported framework: ${options.framework}`);
    }
  }
}
