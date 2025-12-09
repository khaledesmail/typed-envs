import { readFileSync, existsSync } from 'fs';
import type { EnvVariable, ParsedEnv } from '../types/index.js';

export class EnvParser {
  parse(envFilePath: string): ParsedEnv {
    if (!existsSync(envFilePath)) {
      throw new Error(`Environment file not found: ${envFilePath}`);
    }

    const content = readFileSync(envFilePath, 'utf-8');
    const lines = content.split('\n');
    const variables: EnvVariable[] = [];

    for (const line of lines) {
      const trimmed = line.trim();

      // Skip empty lines and comments
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }

      // Parse KEY=VALUE format
      const match = trimmed.match(/^([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/i);
      if (!match || !match[1]) {
        continue;
      }

      const key = match[1];
      const rawValue = match[2] ?? '';
      const value = this.cleanValue(rawValue);
      const type = this.detectType(key, value);

      variables.push({
        key,
        value,
        type,
        required: !value, // If no default value, it's required
      });
    }

    const groups = this.groupVariables(variables);

    return { variables, groups };
  }

  private cleanValue(value: string): string {
    // Remove quotes
    let cleaned = value.trim();
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) ||
        (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
      cleaned = cleaned.slice(1, -1);
    }
    return cleaned;
  }

  private detectType(key: string, value: string): EnvVariable['type'] {
    const lowerKey = key.toLowerCase();
    const lowerValue = value.toLowerCase();

    // JSON detection
    if ((value.startsWith('{') && value.endsWith('}')) ||
        (value.startsWith('[') && value.endsWith(']')) ||
        lowerKey.includes('json') || lowerKey.includes('config')) {
      try {
        JSON.parse(value);
        return 'json';
      } catch {
        // Not valid JSON, continue
      }
    }

    // Array/CSV detection
    if (value.includes(',') &&
        (lowerKey.includes('list') || lowerKey.includes('origins') ||
         lowerKey.includes('allowed') || lowerKey.includes('whitelist') ||
         lowerKey.includes('emails') || lowerKey.includes('hosts'))) {
      return 'array';
    }

    // Path detection
    if (lowerKey.includes('path') || lowerKey.includes('dir') ||
        lowerKey.includes('directory') || lowerKey.includes('folder') ||
        value.startsWith('./') || value.startsWith('../') ||
        value.startsWith('/') || /^[A-Z]:\\/.test(value)) {
      return 'path';
    }

    // Duration detection (7d, 1h, 30m, 45s, etc.)
    if (/^\d+[smhd]$/.test(value) ||
        lowerKey.includes('ttl') || lowerKey.includes('timeout') ||
        lowerKey.includes('duration') || lowerKey.includes('expires')) {
      return 'duration';
    }

    // Port detection
    if (lowerKey.includes('port')) {
      return 'port';
    }

    // URL detection
    if (lowerKey.includes('url') || lowerKey.includes('uri') ||
        value.startsWith('http://') || value.startsWith('https://')) {
      return 'url';
    }

    // Email detection
    if (lowerKey.includes('email') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'email';
    }

    // Boolean detection
    if (lowerValue === 'true' || lowerValue === 'false' ||
        lowerKey.includes('enable') || lowerKey.includes('disable') ||
        lowerKey.startsWith('is_') || lowerKey.startsWith('has_')) {
      return 'boolean';
    }

    // Number detection
    if (/^\d+$/.test(value)) {
      return 'number';
    }

    return 'string';
  }

  private groupVariables(variables: EnvVariable[]): Record<string, EnvVariable[]> {
    const groups: Record<string, EnvVariable[]> = {};

    for (const variable of variables) {
      const prefix = this.extractPrefix(variable.key);

      if (!groups[prefix]) {
        groups[prefix] = [];
      }

      groups[prefix].push(variable);
    }

    return groups;
  }

  private extractPrefix(key: string): string {
    // Extract prefix from keys like DATABASE_URL, JWT_SECRET, REDIS_PORT
    const parts = key.split('_');

    if (parts.length > 1) {
      // Common prefixes
      const firstPart = parts[0]!.toLowerCase();
      return firstPart;
    }

    return 'app';
  }
}
