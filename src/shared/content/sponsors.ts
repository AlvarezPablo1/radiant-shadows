/** Una marca que acompaña al equipo: se muestra en la home (logo, y si tiene, link a su página) */
export interface Sponsor {
  name: string
  /** logo con fondo transparente, se ve sobre el fondo oscuro del sitio */
  logo: string
  /** su página o red (opcional): el logo se vuelve un link */
  url?: string
}

/** Sponsors iniciales (los que están en el código); después se editan desde /admin */
export const SPONSORS: Sponsor[] = [{ name: 'Arena Pro Gaming Club', logo: '/brand/sponsors/arena-pro.webp' }]
