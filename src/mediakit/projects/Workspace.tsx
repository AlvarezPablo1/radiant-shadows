import { useState } from 'react'
import App from '../App'
import { remember, type Project } from './store'

export function Workspace({ initial }: { initial: Project }) {
  const [session, setSession] = useState({ project: initial, key: 0 })
  function open(project: Project) {
    remember(project.id)
    setSession({ project, key: session.key + 1 })
  }
  return <App key={session.key} project={session.project} open={open} />
}
