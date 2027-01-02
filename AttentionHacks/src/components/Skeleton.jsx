import './Avatar.css'
import {useLocation} from 'react-router-dom'
import './Skeleton.css'

const repeat=(count,render)=>Array.from({length:count},(_,i)=>render(i))
const routes={metas:'goals',perfil:'profile',kanban:'boards',calendario:'calendar',
  pomodoro:'timers',meditation:'timers',alarms:'alarms'}

function Lines() {
  return <div className="sk-lines"><i/><i/><i/></div>
}

function Cards({count=3}) {
  return repeat(count,i=><div key={i} className="sk-card">
    <i className="sk-icon"/><Lines/><i className="sk-end"/>
  </div>)
}

function Stats() {
  return <>
    <div className="sk-panel sk-dark"><Lines/><i/></div>
    <div className="sk-panel"><Lines/><i className="sk-matrix"/></div>
  </>
}

function Layout({kind}) {
  switch(kind) {
    case 'home':
    case 'goals':
      return <>
        {kind==='home' && <div className="sk-panel sk-dark sk-streak">
          <Lines/><div className="sk-dots">{repeat(7,i=><i key={i}/>)}</div>
        </div>}
        <div className="sk-row"><i className="sk-title"/><i className="sk-end"/></div>
        <div className="sk-grid"><Cards count={kind==='home'?3:6}/></div>
      </>
    case 'profile':
      return <div className="sk-profile">
        <div className="sk-panel"><i className="sk-icon"/><Lines/>{repeat(4,i=><i key={i}/>)}</div>
        <div className="sk-panel"><Stats/></div>
      </div>
    case 'stats': return <Stats/>
    case 'heat': return <i className="sk-matrix"/>
    case 'award': return <div className="sk-panel sk-dark"><Lines/></div>
    case 'board':
      return <><i className="sk-title"/><div className="sk-columns">
        {repeat(3,i=><div key={i} className="sk-panel"><i className="sk-title"/><Cards count={3-i}/></div>)}
      </div></>
    case 'calendar':
      return <><div className="sk-row"><i className="sk-title"/><i className="sk-end"/></div>
        <i className="sk-controls"/><div className="sk-hours">
          {repeat(10,i=><div key={i} className="sk-row"><i/><i/></div>)}
        </div></>
    case 'alarms':
      return <><div className="sk-row"><i className="sk-title"/><i className="sk-end"/></div>
        <div className="sk-card"><Lines/><i className="sk-icon"/></div>
        <div className="sk-grid"><Cards/></div></>
    case 'timers': return <><i className="sk-add"/><Cards/></>
    case 'tasks': return <div className="sk-panel"><Lines/></div>
    default: return <Cards/>
  }
}

export default function Skeleton({kind,label='Cargando contenido',heading=false}) {
  return <div className="sk" role="status" aria-label={label}>
    <div className={'sk-body sk-view-'+kind} aria-hidden="true">
      {heading && <i className="sk-title"/>}
      <Layout kind={kind}/>
    </div>
  </div>
}

export function RouteSkeleton({shell=false}) {
  const {pathname}=useLocation()
  const [,page,id]=pathname.split('/')
  const kind=page==='kanban' && id?'board':routes[page] || 'home'
  const body=<Skeleton kind={kind} heading={['boards','timers','profile'].includes(kind)}/>
  return shell?<><div className="bar" aria-hidden="true"><span className="brand">
    <img src="/favicon.svg" alt=""/>AttentionHacks</span><span className="avatar sk-avatar"/></div>
    <div className="workspace">{body}</div></>:body
}
