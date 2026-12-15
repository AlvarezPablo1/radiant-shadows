import { addSponsor, moveSponsor, removeSponsor, renameSponsor, replaceSponsorLogo, resetSponsors, useKitSponsors } from '../lib/sponsors'
import { Icon } from './icons'
import { Thumb } from './Thumb'
import { useUI } from './uiContext'

/** Marca → Sponsors: los logos que van en la fila de sponsors de todas las placas */
export function SponsorsSection() {
  const ui = useUI()
  const list = useKitSponsors()

  const add = async () => {
    const logo = await ui.uploadLogo()
    if (!logo) return
    addSponsor('Sponsor nuevo', logo)
    ui.toast('Sponsor agregado: escribile el nombre')
  }
  const replace = async (id: string) => {
    const logo = await ui.uploadLogo()
    if (logo) replaceSponsorLogo(id, logo)
  }
  const remove = async (id: string, name: string) => {
    const ok = await ui.ask<boolean>({
      title: `¿Quitar a ${name || 'este sponsor'}?`,
      body: 'Deja de aparecer en las placas. Lo podés volver a agregar cuando quieras.',
      options: [
        { label: 'Cancelar', value: false },
        { label: 'Quitar', value: true, primary: true },
      ],
    })
    if (ok) removeSponsor(id)
  }

  return (
    <section>
      <h2>Sponsors</h2>
      <ul className="font-list sponsor-list">
        {list.map((s, i) => (
          <li key={s.id}>
            <button className="sponsor-thumb" title="Cambiar logo" aria-label={`Cambiar el logo de ${s.name}`} onClick={() => replace(s.id)}>
              <Thumb src={s.logo} alt="" />
            </button>
            <input className="sponsor-name" value={s.name} aria-label="Nombre del sponsor" onChange={(e) => renameSponsor(s.id, e.target.value)} />
            <button className="ico" title="Mover antes" aria-label="Mover antes" disabled={i === 0} onClick={() => moveSponsor(s.id, -1)}>
              <Icon name="up" size={14} />
            </button>
            <button className="ico" title="Mover después" aria-label="Mover después" disabled={i === list.length - 1} onClick={() => moveSponsor(s.id, 1)}>
              <Icon name="down" size={14} />
            </button>
            <button className="ico danger" title="Quitar" aria-label={`Quitar a ${s.name}`} onClick={() => remove(s.id, s.name)}>
              <Icon name="trash" size={14} />
            </button>
          </li>
        ))}
      </ul>
      {!list.length && <p className="note">Sin sponsors: las placas salen sin la fila de logos.</p>}
      <button className="btn wide" onClick={add}>
        <Icon name="plus" size={14} /> Agregar sponsor
      </button>
      <p className="note">
        Aparecen solos en todas las placas, en este orden, en un lugar donde no tapen textos. Conviene el ícono del sponsor (sin fondo o con fondo liso).{' '}
        <button className="link-btn" onClick={resetSponsors}>
          Volver a los de fábrica
        </button>
      </p>
    </section>
  )
}
