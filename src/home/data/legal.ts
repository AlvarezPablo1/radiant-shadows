import { PRIVACY } from './legal/privacy'
import { TERMS } from './legal/terms'
import type { LegalText } from './legal/types'

export interface LegalDoc {
  id: string
  label: string
  title: string
  text: LegalText
}

/** Páginas legales del footer; cada una abre un modal con su texto */
export const LEGAL_DOCS: LegalDoc[] = [
  { id: 'terminos', label: 'Términos', title: 'TÉRMINOS Y CONDICIONES', text: TERMS },
  { id: 'privacidad', label: 'Privacidad', title: 'POLÍTICA DE PRIVACIDAD', text: PRIVACY },
]
