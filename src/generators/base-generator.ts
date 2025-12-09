import type { GeneratorOptions } from '../types/index.js';

export abstract class BaseGenerator {
  constructor(protected options: GeneratorOptions) {}

  abstract generate(): Promise<void>;

  protected capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  protected toCamelCase(str: string): string {
    return str.toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  protected toPascalCase(str: string): string {
    const camel = this.toCamelCase(str);
    return this.capitalizeFirst(camel);
  }

  protected getZodType(type: string): string {
    switch (type) {
      case 'number':
      case 'port':
        return 'z.coerce.number()';
      case 'boolean':
        return 'z.coerce.boolean()';
      case 'url':
        return 'z.string().url()';
      case 'email':
        return 'z.string().email()';
      case 'json':
        return 'z.string().transform((str) => JSON.parse(str))';
      case 'array':
        return 'z.string().transform((str) => str.split(",").map(s => s.trim()))';
      case 'path':
        return 'z.string()';
      case 'duration':
        return 'z.string()';
      default:
        return 'z.string()';
    }
  }

  protected getJoiType(type: string): string {
    switch (type) {
      case 'number':
      case 'port':
        return 'Joi.number()';
      case 'boolean':
        return 'Joi.boolean()';
      case 'url':
        return 'Joi.string().uri()';
      case 'email':
        return 'Joi.string().email()';
      case 'json':
        return 'Joi.string().custom((value) => JSON.parse(value))';
      case 'array':
        return 'Joi.string().custom((value) => value.split(",").map(s => s.trim()))';
      case 'path':
        return 'Joi.string()';
      case 'duration':
        return 'Joi.string()';
      default:
        return 'Joi.string()';
    }
  }

  protected getTypeScriptType(type: string): string {
    switch (type) {
      case 'number':
      case 'port':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'json':
        return 'any';
      case 'array':
        return 'string[]';
      case 'path':
        return 'string';
      case 'duration':
        return 'string';
      default:
        return 'string';
    }
  }

  protected getClassValidatorDecorator(type: string, required: boolean): string {
    const decorators: string[] = [];

    if (!required) {
      decorators.push('@IsOptional()');
    }

    switch (type) {
      case 'number':
      case 'port':
        decorators.push('@IsNumber()');
        break;
      case 'boolean':
        decorators.push('@IsBoolean()');
        break;
      case 'url':
        decorators.push('@IsUrl()');
        break;
      case 'email':
        decorators.push('@IsEmail()');
        break;
      case 'json':
        decorators.push('@IsString()');
        decorators.push('@IsJSON()');
        break;
      case 'array':
        decorators.push('@IsString()');
        break;
      case 'path':
        decorators.push('@IsString()');
        break;
      case 'duration':
        decorators.push('@IsString()');
        break;
      default:
        decorators.push('@IsString()');
    }

    return decorators.join('\n  ');
  }
}
