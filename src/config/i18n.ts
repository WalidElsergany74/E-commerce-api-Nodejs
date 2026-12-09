import i18n from 'i18n';
import path from 'path';

i18n.configure({
  locales: ['en', 'ar'],
  defaultLocale: 'ar',
  directory: path.join(__dirname, '../../locales'),
  header: 'accept-language',
  queryParameter: 'lang',
  objectNotation: true,
  retryInDefaultLocale: true,
  updateFiles: false,
  autoReload: false
});

export default i18n;
