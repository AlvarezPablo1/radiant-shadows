/** el suplente: además lleva su rol en el juego */
export const SIXTH_PLAYER = '6to player'
/** roles que además llevan su rol en el juego: "6to player · Duelista", "IGL · Controlador" */
export const WITH_SUB_ROLE = [SIXTH_PLAYER, 'IGL']
export const hasSubRole = (role?: string) => !!role && WITH_SUB_ROLE.includes(role)

/** el rol tal como se muestra: "Duelista", "6to player · Duelista" o "IGL · Controlador" (con `t` para traducir cada parte) */
export function roleLabel(m: Pick<Member, 'role' | 'subRole'>, t: (s: string) => string = (s) => s) {
  return [m.role, hasSubRole(m.role) ? m.subRole : undefined]
    .filter((x): x is string => !!x)
    .map(t)
    .join(' · ')
}

export interface Member {
  name: string
  /** nombre y apellido (el mediakit lo usa en las placas de MVP) */
  realName?: string
  /** "Masculino" o "Game Changers"; si falta, es del masculino */
  team?: string
  /** foto recortada sin fondo; si falta se muestra una silueta */
  photo?: string
  /** achica la foto si viene recortada más cerca que las demás (1 = alto completo) */
  photoScale?: number
  /** Duelista, 2nd duelista, Iniciador, Controlador, Centinela, Flex, IGL, 6to player · o el puesto en el staff */
  role?: string
  /** el 6to player y el IGL además tienen su rol en el juego (p. ej. Duelista) */
  subRole?: string
  /** rango de Valorant según tracker.gg, p. ej. "Inmortal 3" o "Radiante" */
  rank?: string
  nationality?: string
  /** bandera en emoji, p. ej. "🇦🇷" */
  flag?: string
  age?: number
  /** perfil en tracker.gg para ver sus stats */
  tracker?: string
  /** redes: el mediakit las usa para arrobar en los copys */
  instagram?: string
  x?: string
}

/** Roster masculino (MAIN). Los datos que falten se muestran como "—" */
export const MAIN_PLAYERS: Member[] = [
  { name: 'Aku', photo: '/brand/players/aku.webp', photoScale: 0.86, role: 'Duelista', rank: 'Radiante', nationality: 'Argentina', flag: '🇦🇷', age: 19,
    tracker: 'https://tracker.gg/valorant/profile/riot/akuzera%23sfb/overview?platform=pc&playlist=competitive&season=d816f426-48ea-f052-117f-9697a155b319' },
  { name: 'Reko', photo: '/brand/players/reko.webp', role: 'Iniciador', rank: 'Inmortal 1', nationality: 'Uruguay', flag: '🇺🇾', age: 18,
    tracker: 'https://tracker.gg/valorant/profile/riot/Reko%2318y/overview?platform=pc&playlist=competitive&season=d816f426-48ea-f052-117f-9697a155b319' },
  { name: 'Splotza', photo: '/brand/players/splotza.webp', role: 'Controlador', rank: 'Inmortal 3', nationality: 'Argentina', flag: '🇦🇷', age: 18,
    tracker: 'https://tracker.gg/valorant/profile/riot/NEVER%20GIVE%20UP%23Was/overview?playlist=premier&platform=pc' },
]

/** Cuerpo técnico del roster masculino */
export const MAIN_STAFF: Member[] = [
  { name: 'Wasi', role: 'Coach', rank: 'Inmortal 3', nationality: 'Argentina', flag: '🇦🇷', age: 22,
    tracker: 'https://tracker.gg/valorant/profile/riot/NEVER%20GIVE%20UP%23Was/overview?playlist=premier&platform=pc' },
  { name: 'Skull', role: 'Assistant coach', photo: '/brand/players/skull.webp', rank: 'Inmortal 2', nationality: 'Argentina', flag: '🇦🇷', age: 19,
    tracker: 'https://tracker.gg/valorant/profile/riot/Skull%23UNDER/overview?playlist=premier&platform=pc' },
]

/** Los integrantes de un equipo (los que no dicen equipo son del masculino) */
export const ofTeam = (members: Member[], team: 'Masculino' | 'Game Changers') => members.filter((m) => (m.team ?? 'Masculino') === team)
