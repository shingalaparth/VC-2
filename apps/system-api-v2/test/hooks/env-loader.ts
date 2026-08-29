import { ObjectLike } from '@repo/shared';
import { readFileSync } from 'fs';
import { join } from 'path';

export function envLoader(envName = '.env'): ObjectLike {
  const content = readFileSync(join(__dirname, `../../${envName}`), 'utf-8');
  const config = content.split('\n').reduce((obj, next) => {
    const [key, value] = next.split('=');

    if (key && value) {
      Object.assign(obj, { [key.trim()]: value.trim() });
    }

    return obj;
  }, {} as any);

  return config;
}
