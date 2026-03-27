import 'server-only'

// Type-safe way to map locales to dictionaries
const dictionaries = {
  en: () => import('./en.json').then((module) => module.default),
  ar: () => import('./ar.json').then((module) => module.default),
}

type Locale = keyof typeof dictionaries

export const getDictionary = async (locale: Locale) =>
  dictionaries[locale]?.() ?? dictionaries.en()
