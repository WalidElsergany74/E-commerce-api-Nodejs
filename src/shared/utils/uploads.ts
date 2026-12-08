import fs from 'fs';
import os from 'os';
import path from 'path';

export const getUploadsRoot = (): string =>
  process.env.VERCEL
    ? path.join(os.tmpdir(), 'uploads')
    : path.join(process.cwd(), 'src', 'uploads');

export const getUploadPath = (folder: string, filename: string): string => {
  const targetDir = path.join(getUploadsRoot(), folder);
  fs.mkdirSync(targetDir, { recursive: true });
  return path.join(targetDir, filename);
};

export const getBaseUrl = (): string => {
  if (process.env.BASE_URL) {
    return process.env.BASE_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return '';
};
