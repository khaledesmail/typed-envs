import { writeFileSync } from 'fs';
import { join } from 'path';
import { BaseGenerator } from './base-generator.js';

export class NestjsGenerator extends BaseGenerator {
  async generate(): Promise<void> {
    if (this.options.validator === 'zod') {
      await this.generateZodConfig();
    } else if (this.options.validator === 'class-validator') {
      await this.generateClassValidatorConfig();
    }

    await this.generateConfigService();
    await this.generateConfigModule();
    await this.generateEnvExample();
  }

  private async generateZodConfig(): Promise<void> {
    const { variables } = this.options.parsedEnv;

    const schemaFields = variables.map(v => {
      const zodType = this.getZodType(v.type);
      const optional = v.required ? '' : '.optional()';
      const defaultValue = v.value ? `.default('${v.value}')` : '';
      return `  ${v.key}: ${zodType}${optional}${defaultValue},`;
    }).join('\n');

    const content = `import { z } from 'zod';

export const envSchema = z.object({
${schemaFields}
});

export type Environment = z.infer<typeof envSchema>;

export function validate(config: Record<string, unknown>) {
  return envSchema.parse(config);
}
`;

    writeFileSync(join(this.options.outputDir, 'env.validation.ts'), content);
    console.log('  ✓ Generated env.validation.ts');
  }

  private async generateClassValidatorConfig(): Promise<void> {
    const { variables } = this.options.parsedEnv;

    const classFields = variables.map(v => {
      const decorator = this.getClassValidatorDecorator(v.type, v.required);
      const tsType = this.getTypeScriptType(v.type);
      return `  ${decorator}\n  ${v.key}!: ${tsType};`;
    }).join('\n\n');

    const content = `import { IsString, IsNumber, IsBoolean, IsUrl, IsEmail, IsOptional } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { validateSync } from 'class-validator';

export class EnvironmentVariables {
${classFields}
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;
}
`;

    writeFileSync(join(this.options.outputDir, 'env.validation.ts'), content);
    console.log('  ✓ Generated env.validation.ts');
  }

  private async generateConfigService(): Promise<void> {
    const { groups } = this.options.parsedEnv;

    const getterMethods = Object.entries(groups).map(([group, vars]) => {
      const properties = vars.map(v => {
        const camelKey = this.toCamelCase(v.key.replace(new RegExp(`^${group}_`, 'i'), ''));
        const tsType = this.getTypeScriptType(v.type);
        return `    ${camelKey}: this.configService.get<${tsType}>('${v.key}')!,`;
      }).join('\n');

      return `  get ${group}() {
    return {
${properties}
    };
  }`;
    }).join('\n\n');

    const content = `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Environment } from './env.validation.js';

@Injectable()
export class AppConfigService {
  constructor(private configService: ConfigService<Environment, true>) {}

${getterMethods}
}
`;

    writeFileSync(join(this.options.outputDir, 'config.service.ts'), content);
    console.log('  ✓ Generated config.service.ts');
  }

  private async generateConfigModule(): Promise<void> {
    const content = `import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { AppConfigService } from './config.service.js';
import { validate } from './env.validation.js';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
  ],
  providers: [AppConfigService],
  exports: [AppConfigService],
})
export class ConfigModule {}
`;

    writeFileSync(join(this.options.outputDir, 'config.module.ts'), content);
    console.log('  ✓ Generated config.module.ts');
  }

  private async generateEnvExample(): Promise<void> {
    const { variables } = this.options.parsedEnv;

    const lines = variables.map(v => {
      const comment = v.required ? '# Required' : '# Optional';
      const value = v.value || '';
      return `${comment}\n${v.key}=${value}`;
    }).join('\n\n');

    writeFileSync(join(this.options.outputDir, '../.env.example'), lines);
    console.log('  ✓ Generated .env.example');
  }
}
