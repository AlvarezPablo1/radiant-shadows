/** Una marca que acompaña al equipo: se muestra en la home (logo, y si tiene, link a su página) */
export interface Sponsor {
  name: string
  /** logo con fondo transparente, se ve sobre el fondo oscuro del sitio */
  logo: string
  /** su página o red (opcional): el logo se vuelve un link */
  url?: string
}
