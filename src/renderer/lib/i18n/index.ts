import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import de from './de.json'
import zh from './zh.json'
import es from './es.json'
import fr from './fr.json'
import ja from './ja.json'
import ko from './ko.json'

const SUPPORTED = ['en', 'de', 'es', 'fr', 'ja', 'ko', 'zh']
const detected = navigator.language.split('-')[0]
const defaultLng = SUPPORTED.includes(detected) ? detected : 'en'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      de: { translation: de },
      zh: { translation: zh },
      es: { translation: es },
      fr: { translation: fr },
      ja: { translation: ja },
      ko: { translation: ko },
    },
    lng: defaultLng,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

export default i18n
