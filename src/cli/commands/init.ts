import chalk from 'chalk';
import { existsSync, mkdirSync } from 'fs';
import type { CommandOptions } from '../../types/index.js';
import { EnvParser } from '../../parser/env-parser.js';
import { GeneratorFactory } from '../../generators/generator-factory.js';

export async function initCommand(options: CommandOptions) {
  try {
    console.log(chalk.blue.bold('\n🚀 Initializing typed-envs...\n'));

    // Check if .env file exists
    if (!existsSync(options.envFile)) {
      console.log(chalk.yellow(`⚠️  No ${options.envFile} file found.`));
      console.log(chalk.gray(`Creating example .env file...\n`));

      // TODO: Create example .env file
      throw new Error('Please create a .env file first');
    }

    console.log(chalk.green(`✓ Found ${options.envFile}`));
    console.log(chalk.gray(`  Framework: ${options.framework}`));
    console.log(chalk.gray(`  Validator: ${options.validator}\n`));

    // Parse .env file
    console.log(chalk.blue('📝 Parsing environment variables...'));
    const parser = new EnvParser();
    const parsedEnv = parser.parse(options.envFile);

    console.log(chalk.green(`✓ Found ${parsedEnv.variables.length} variables\n`));

    // Show detected variables
    console.log(chalk.blue('📊 Detected variables:'));
    for (const variable of parsedEnv.variables) {
      const typeColor = variable.type === 'string' ? 'gray' : 'cyan';
      console.log(
        chalk.gray(`  • ${variable.key}`) +
        chalk[typeColor](` (${variable.type})`) +
        (variable.required ? chalk.red(' *required') : '')
      );
    }
    console.log('');

    // Generate config files
    const outputDir = options.output || './src/config';
    console.log(chalk.blue(`📦 Generating config files in ${outputDir}...`));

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

    console.log(chalk.green.bold('\n✨ Done! Configuration files generated successfully.\n'));

    // Show required dependencies
    const deps = ['dotenv'];
    if (options.validator === 'zod') deps.push('zod');
    if (options.validator === 'joi') deps.push('joi');
    if (options.validator === 'class-validator') deps.push('class-validator', 'class-transformer');

    console.log(chalk.yellow.bold('⚠️  Required dependencies:'));
    console.log(chalk.gray(`   Run: ${chalk.cyan(`npm install ${deps.join(' ')}`)}\n`));

    console.log(chalk.gray('Next steps:'));
    console.log(chalk.gray(`  1. Install required dependencies (see above)`));
    console.log(chalk.gray(`  2. Review generated files in ${outputDir}`));
    console.log(chalk.gray('  3. Import and use the configuration in your app'));
    console.log(chalk.gray(`  4. Run ${chalk.cyan('typed-envs generate')} to regenerate after changes\n`));

  } catch (error) {
    console.error(chalk.red.bold('\n❌ Error:'), error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
