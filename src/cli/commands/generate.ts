import chalk from 'chalk';
import { existsSync, mkdirSync } from 'fs';
import type { CommandOptions } from '../../types/index.js';
import { EnvParser } from '../../parser/env-parser.js';
import { GeneratorFactory } from '../../generators/generator-factory.js';

export async function generateCommand(options: CommandOptions) {
  try {
    console.log(chalk.blue.bold('\n🔄 Regenerating configuration...\n'));

    if (!existsSync(options.envFile)) {
      throw new Error(`Environment file not found: ${options.envFile}`);
    }

    const parser = new EnvParser();
    const parsedEnv = parser.parse(options.envFile);

    console.log(chalk.green(`✓ Parsed ${parsedEnv.variables.length} variables`));

    const outputDir = options.output || './src/config';

    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    const generator = GeneratorFactory.create({
      framework: options.framework,
      validator: options.validator,
      parsedEnv,
      outputDir,
    });

    await generator.generate();

    console.log(chalk.green.bold('\n✨ Configuration regenerated successfully!\n'));

  } catch (error) {
    console.error(chalk.red.bold('\n❌ Error:'), error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
