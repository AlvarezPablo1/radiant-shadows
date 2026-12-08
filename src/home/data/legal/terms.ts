import { CONTACT_MAIL, type LegalText } from './types'

/** Términos y condiciones de uso del sitio */
export const TERMS: LegalText = {
  updated: '8 de diciembre de 2026',
  intro:
    'Estos términos explican cómo se puede usar el sitio de Radiant Shadows. Al navegarlo o usar el formulario de contacto, aceptás estas condiciones. Si no estás de acuerdo, te pedimos que no lo uses.',
  sections: [
    {
      title: 'Quiénes somos',
      paragraphs: [
        'Radiant Shadows es una organización argentina de esports que compite en Valorant con un roster masculino y uno de Game Changers.',
        'En este sitio compartimos información sobre nuestros equipos, partidos, resultados, logros y novedades, y ofrecemos un formulario para contactarnos.',
      ],
    },
    {
      title: 'Uso del sitio',
      paragraphs: ['El sitio es gratuito y no hace falta registrarse para usarlo. Al usarlo, te comprometés a:'],
      items: [
        'No usarlo para nada ilegal ni que perjudique a otras personas.',
        'No intentar entrar a las secciones privadas del staff ni afectar la seguridad o el funcionamiento del sitio.',
        'No mandar spam, mensajes ofensivos, discriminatorios o engañosos por el formulario de contacto.',
        'No usar programas automáticos para copiar el contenido de forma masiva o sobrecargar el sitio.',
      ],
    },
    {
      title: 'Marca y contenido',
      paragraphs: [
        'El nombre Radiant Shadows, el logo, las mascotas (el dragón y la dragona), los diseños, las fotos, los videos y los textos del sitio son de Radiant Shadows o se usan con permiso de sus dueños.',
        'Podés compartir los enlaces y las publicaciones oficiales mencionando la fuente. Para usar la marca o el logo en productos, eventos, perfiles o cualquier cosa que pueda parecer oficial, necesitás nuestra autorización por escrito.',
        'Valorant es una marca de Riot Games, Inc. Radiant Shadows es un equipo independiente y no está asociado ni patrocinado por Riot Games. Las marcas de torneos, organizadores y sponsors pertenecen a sus respectivos dueños.',
      ],
    },
    {
      title: 'Partidos, resultados y noticias',
      paragraphs: [
        'Tratamos de mantener el calendario, los resultados y las noticias al día, pero las fechas y horarios pueden cambiar por decisión de los organizadores de cada torneo. La información oficial de cada competencia es la que publica su organizador.',
      ],
    },
    {
      title: 'Tryouts y contacto',
      paragraphs: [
        'Mandar el formulario no garantiza una respuesta ni un lugar en el equipo. Cada convocatoria a tryouts tiene sus propios requisitos, que comunicamos en su momento.',
        'Si sos menor de 18 años y querés participar de unos tryouts, vamos a pedir la autorización de tu madre, padre o tutor.',
      ],
    },
    {
      title: 'Tienda',
      paragraphs: [
        'La tienda oficial todavía no está disponible. Cuando abra, las compras van a tener sus propias condiciones (precios, medios de pago, envíos, cambios, devoluciones y botón de arrepentimiento), de acuerdo con la Ley de Defensa del Consumidor.',
      ],
    },
    {
      title: 'Enlaces a otros sitios',
      paragraphs: [
        'El sitio tiene enlaces a Twitch, X, Instagram, Discord y a sitios de sponsors y torneos. Esos sitios tienen sus propios términos y políticas, y no somos responsables de su contenido.',
      ],
    },
    {
      title: 'Disponibilidad y responsabilidad',
      paragraphs: [
        'Hacemos lo posible para que el sitio funcione bien, pero puede tener interrupciones, errores o cambios sin aviso. En la medida en que la ley lo permite, no nos hacemos responsables por daños que resulten del uso del sitio o de no poder usarlo.',
      ],
    },
    {
      title: 'Cambios en estos términos',
      paragraphs: ['Podemos actualizar estos términos. La fecha de arriba indica la última versión; si seguís usando el sitio después de un cambio, se entiende que lo aceptás.'],
    },
    {
      title: 'Ley aplicable',
      paragraphs: ['Estos términos se rigen por las leyes de la República Argentina.'],
    },
    {
      title: 'Contacto',
      paragraphs: [`Si tenés dudas sobre estos términos, escribinos desde el formulario de contacto o a ${CONTACT_MAIL}.`],
    },
  ],
}
