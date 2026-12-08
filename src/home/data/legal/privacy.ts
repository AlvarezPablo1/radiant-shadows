import { CONTACT_MAIL, type LegalText } from './types'

/** Política de privacidad (Ley 25.326 de Protección de los Datos Personales) */
export const PRIVACY: LegalText = {
  updated: '8 de diciembre de 2026',
  intro:
    'Esta política explica qué datos juntamos en el sitio de Radiant Shadows, para qué los usamos y qué derechos tenés sobre ellos, de acuerdo con la Ley 25.326 de Protección de los Datos Personales de la República Argentina.',
  sections: [
    {
      title: 'Quién es responsable',
      paragraphs: [`Radiant Shadows es responsable de los datos que se juntan en este sitio. Para cualquier consulta sobre tus datos, escribinos a ${CONTACT_MAIL}.`],
    },
    {
      title: 'Qué datos juntamos',
      items: [
        'Formulario de contacto: tu nombre, tu mail, el motivo y el mensaje que nos escribas. Sólo los recibimos si mandás el formulario.',
        'Estadísticas de uso: qué páginas se visitan, desde qué país aproximado, con qué tipo de dispositivo y navegador, de dónde llegaste y cuánto tarda en cargar el sitio. Las juntamos con Vercel Web Analytics y Speed Insights, que no usan cookies y no nos permiten saber quién sos.',
        'Datos técnicos: como cualquier sitio, el servidor registra datos básicos de cada visita (por ejemplo, la dirección IP y la fecha) por seguridad y para que el sitio funcione.',
        'En tu navegador: guardamos un dato temporal que se borra al cerrar la pestaña, para la animación al cambiar de página, y en Navidad, Halloween y Pascuas, si ya viste el aviso del juego de esa época (para no mostrártelo de nuevo). No usamos cookies de publicidad ni de seguimiento.',
      ],
      after: ['No te pedimos datos sensibles (salud, religión, opiniones políticas, etc.). Por favor, no los incluyas en tu mensaje.'],
    },
    {
      title: 'Para qué los usamos',
      items: [
        'Para responder tu consulta y darle seguimiento (sponsors, prensa, tryouts, creadores de contenido u otros temas).',
        'Para entender cómo se usa el sitio y mejorarlo.',
        'Para mantener el sitio seguro y evitar abusos.',
      ],
      after: ['No vendemos tus datos, no los usamos para publicidad y no te vamos a mandar novedades por mail si no nos lo pedís.'],
    },
    {
      title: 'Con quién los compartimos',
      paragraphs: ['Para que el sitio funcione usamos estos servicios, que tratan los datos sólo para prestarnos ese servicio:'],
      items: [
        'Vercel (alojamiento del sitio y estadísticas de uso).',
        'Resend (envío del formulario de contacto por mail).',
        'Google (la casilla de Gmail donde recibimos los mensajes).',
      ],
      after: [
        'Estos proveedores pueden guardar los datos en servidores fuera de la Argentina, por ejemplo en los Estados Unidos. Al aceptar esta política en el formulario de contacto, aceptás también esa transferencia.',
        'Además, podemos compartir datos si una autoridad competente nos lo exige por ley.',
      ],
    },
    {
      title: 'Cuánto tiempo los guardamos',
      paragraphs: [
        'Guardamos los mensajes del formulario el tiempo necesario para responderte y darle seguimiento a tu consulta. Podés pedirnos que los borremos en cualquier momento. Las estadísticas de uso se ven en forma agrupada y no te identifican.',
      ],
    },
    {
      title: 'Tus derechos',
      paragraphs: [
        `Podés pedirnos ver, corregir, actualizar o borrar tus datos escribiendo a ${CONTACT_MAIL}. Respondemos los pedidos de acceso dentro de los 10 días corridos y los de corrección o borrado dentro de los 5 días hábiles.`,
        'El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326.',
        'La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.',
      ],
    },
    {
      title: 'Menores de edad',
      paragraphs: [
        'El sitio es para todo público. Si sos menor de 18 años, pedile a tu madre, padre o tutor que te acompañe antes de mandarnos tus datos. Si nos enteramos de que recibimos datos de un menor sin ese acompañamiento, podemos borrarlos.',
      ],
    },
    {
      title: 'Seguridad',
      paragraphs: [
        'El sitio funciona con conexión segura (HTTPS). Las secciones privadas del staff tienen acceso con contraseña y usan una cookie de sesión sólo para quienes ingresan ahí; las visitas comunes no la reciben.',
      ],
    },
    {
      title: 'Cambios en esta política',
      paragraphs: ['Podemos actualizar esta política. La fecha de arriba indica la última versión.'],
    },
  ],
}
