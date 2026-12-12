import { computed, ref, type Ref } from 'vue'
import { messages, type Locale } from '@/i18n/messages'

const locale: Ref<Locale> = ref('id')

export function useI18n() {
  const t = computed(() => messages[locale.value])

  function setLocale(next: Locale) {
    locale.value = next
  }

  return { locale, t, setLocale }
}