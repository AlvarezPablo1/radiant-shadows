/** Persona del staff o creador de contenido */
export interface Person {
  role: string
  name: string
  /** apodo con el que se la conoce */
  nick: string
  age: number
  /** foto recortada sin fondo; si falta se muestra una silueta */
  photo?: string
  instagram?: string
  x?: string
  twitch?: string
}

/** "@usuario" a partir del link del perfil */
export const handleFromUrl = (url: string) => '@' + new URL(url).pathname.split('/').filter(Boolean)[0]
