import { writeFileSync } from 'fs';
import { join } from 'path';
import { BaseGenerator } from './base-generator.js';

export class ExpressGenerator extends BaseGenerator {
  async generate(): Promise<void> {
    if (this.options.validator === 'zod') {
      await this.generateZodConfig();
    } else if (this.options.validator === 'joi') {
      await this.generateJoiConfig();
    }

    await this.generateEnvExample();
  }

  private async generateZodConfig(): Promise<void> {
    const { variables, groups } = this.options.parsedEnv;

    // Generate schema
    const schemaFields = variables.map(v => {
      const zodType = this.getZodType(v.type);
      const optional = v.required ? '' : '.optional()';
      const defaultValue = v.value ? `.default('${v.value}')` : '';
      return `  ${v.key}: ${zodType}${optional}${defaultValue},`;
    }).join('\n');

    // Generate grouped config object
    const configGroups = Object.entries(groups).map(([group, vars]) => {
      const properties = vars.map(v => {
        const camelKey = this.toCamelCase(v.key.replace(new RegExp(`^${group}_`, 'i'), ''));
        return `    ${camelKey}: env.${v.key},`;
      }).join('\n');

      return `  ${group}: {\n${properties}\n  },`;
    }).join('\n');

    const content = `import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
${schemaFields}
});

// Validate environment variables
const env = envSchema.parse(process.env);

export type Environment = z.infer<typeof envSchema>;

// Export typed configuration
export const config = {
${configGroups}
} as const;

export type Config = typeof config;
`;

    writeFileSync(join(this.options.outputDir, 'config.ts'), content);
    console.log('  ✓ Generated config.ts');
  }

  private async generateJoiConfig(): Promise<void> {
    const { variables, groups } = this.options.parsedEnv;

    const schemaFields = variables.map(v => {
      const joiType = this.getJoiType(v.type);
      const required = v.required ? '.required()' : '.optional()';
      const defaultValue = v.value ? `.default('${v.value}')` : '';
      return `  ${v.key}: ${joiType}${required}${defaultValue},`;
    }).join('\n');

    const configGroups = Object.entries(groups).map(([group, vars]) => {
      const properties = vars.map(v => {
        const camelKey = this.toCamelCase(v.key.replace(new RegExp(`^${group}_`, 'i'), ''));
        return `    ${camelKey}: env.${v.key},`;
      }).join('\n');

      return `  ${group}: {\n${properties}\n  },`;
    }).join('\n');

    const content = `import Joi from 'joi';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = Joi.object({
${schemaFields}
}).unknown();

const { error, value: env } = envSchema.validate(process.env);

if (error) {
  throw new Error(\`Config validation error: \${error.message}\`);
}

// Export typed configuration
export const config = {
${configGroups}
} as const;
`;

    writeFileSync(join(this.options.outputDir, 'config.ts'), content);
    console.log('  ✓ Generated config.ts');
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
