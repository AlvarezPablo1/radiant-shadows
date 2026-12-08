/** Un apartado de un texto legal: título, párrafos y (si hace falta) una lista */
export interface LegalSection {
  title: string
  paragraphs?: string[]
  items?: string[]
  /** párrafos que van después de la lista */
  after?: string[]
}

export interface LegalText {
  updated: string
  intro: string
  sections: LegalSection[]
}

export const CONTACT_MAIL = 'radiantshadowscontacto@gmail.com'
