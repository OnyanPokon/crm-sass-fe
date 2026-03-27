import stringsData from '@/data/strings';

export function upperFirst(str: string): string {
  const strings = str.split(/\W/g);
  return strings.map((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()).join(' ');
}

let currentLang: keyof typeof stringsData = (typeof window !== 'undefined' && (localStorage.getItem('lang') as keyof typeof stringsData)) || 'en';

export function setLanguage(lang: keyof typeof stringsData) {
  currentLang = lang;
  if (typeof window !== 'undefined') {
    localStorage.setItem('lang', lang);
  }
}

export function getLanguage(): keyof typeof stringsData {
  return currentLang;
}

export default function strings<T extends keyof (typeof stringsData)['en']>(key: T, ...args: any[]): (typeof stringsData)['en'][T] {
  const string = (stringsData[currentLang][key] ?? stringsData.en[key] ?? String(key)) as string;
  const variables = Array.from(string.matchAll(/\$[0-9]+/g)).map((match) => match[0]);
  return variables.reduce((acc, variable) => acc.replace(variable, args[parseInt(variable.slice(1)) - 1]), string) as (typeof stringsData)['en'][T];
}
