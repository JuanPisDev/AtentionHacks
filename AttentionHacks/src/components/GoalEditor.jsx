import ConfirmDialog from './ConfirmDialog'
import ToolIllustration from './ToolIllustrations'
import Dropdown,{Chevron} from './Dropdown'
import {useId,useRef,useState} from 'react'
import {Link,useOutletContext} from 'react-router-dom'
import {Dialog} from './GoalHistory'

const kinds = {
  manual:'Hábito manual',
  focus_minutes:'Pomodoro · Minutos de trabajo',
  focus_count:'Pomodoro · Bloques completados',
  meditation_minutes:'Meditación · Minutos',
  meditation_count:'Meditación · Sesiones completadas',
  task_count:'Kanban · Cantidad de tareas',
  tasks:'Kanban · Tareas específicas',
  board:'Kanban · Completar un tablero',
  alarm:'Alarma · Recordatorio diario'
}

function scene(kind) {
  return kind.startsWith('focus')?'pomodoro':kind.startsWith('meditation')?'meditation':
    kind==='alarm'?'alarms':kind==='manual'?'habit':'kanban'
}

const images={habit:'Calendario',kanban:'Kanban',pomodoro:'Pomodoro',meditation:'Meditación',alarms:'Alarmas'}
const palette=['#197d63','#ca5d34','#7260ab','#2775a1','#bd4977']

function HabitStyle({goal}) {
  const [image,setImage]=useState(goal?.illustration || 'habit')
  const [color,setColor]=useState(goal?.color || palette[0])
  return <div className="habit-style">
    <strong>Ilustración</strong>
    <input type="hidden" name="illustration" value={image}/>
    <div className="habit-scenes">
      {Object.entries(images).map(([tool,name])=><button type="button" key={tool}
        aria-label={name} title={name} aria-pressed={image===tool} style={{color}} onClick={()=>setImage(tool)}>
        <ToolIllustration tool={tool}/>
      </button>)}
    </div>
    <div className="habit-colors">
      {palette.map((tone,index)=><button key={tone} type="button" style={{'--tone':tone}}
        aria-label={['Verde','Naranja','Violeta','Azul','Rosa'][index]} aria-pressed={tone===color}
        onClick={()=>setColor(tone)}/>)}
      <label>Otro color<input type="color" name="color" value={color} onChange={e=>setColor(e.target.value)}/></label>
    </div>
  </div>
}

function KindLabel({kind}) {
  const tool=scene(kind)
  return <>
    <span className={'kind-art '+tool}><ToolIllustration tool={tool}/></span>
    <span>{kinds[kind]}</span>
  </>
}

function GoalNumber({label,name,min=1,max,initial}) {
  const id=useId()
  const input=useRef(null)
  return <div>
    <label htmlFor={id}>{label}</label>
    <div className="goal-number">
      <button type="button" aria-label={'Disminuir '+label.toLowerCase()} onClick={()=>input.current.stepDown()}><Chevron/></button>
      <input ref={input} id={id} name={name} type="number" inputMode="numeric" min={min} max={max} required defaultValue={initial}/>
      <button type="button" aria-label={'Aumentar '+label.toLowerCase()} onClick={()=>input.current.stepUp()}><Chevron/></button>
    </div>
  </div>
}

export function GoalEditor({lists,close}) {
  const {changeGoal,goalError,goalBusy,alarms}=useOutletContext()
  const [kind,setKind]=useState('manual')
  const [board,setBoard]=useState('')
  const [selected,setSelected]=useState([])
  const [time,setTime]=useState('09:00')
  const [title,setTitle]=useState('')
  const boards=new Map(lists?.map(l=>[l.board,l.board_title]))
  const tasks=lists?.filter(l=>String(l.board)===board).flatMap(l=>l.items) || []
  const kanban=['task_count','tasks','board'].includes(kind)
  const quantity=kind.endsWith('_minutes') || kind.endsWith('_count')
  async function submit(e) {
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    if(kind==='tasks') data.task_ids=selected
    if(await changeGoal('POST',null,data)) close()
  }

  return <Dialog title="Nueva meta" close={close}>
    <form onSubmit={submit}>
      <div className="goal-kind">
        <input type="hidden" name="kind" value={kind}/>
        <strong>Tipo de meta</strong>
        <Dropdown label={<KindLabel kind={kind}/>}>{collapse=>
          <div className="kind-options" role="group" aria-label="Tipo de meta">
            {Object.keys(kinds).map(value=><button key={value} type="button" aria-pressed={kind===value}
              onClick={()=>{setKind(value);collapse()}}>
              <KindLabel kind={value}/>
            </button>)}
          </div>}
        </Dropdown>
      </div>
      <label>Meta diaria<input required maxLength={80} name="title" value={title} onChange={e=>setTitle(e.target.value)}
        placeholder={kind==='alarm'?'Tomar agua, almorzar, ir al gimnasio…':'¿Qué quieres conseguir?'} pattern={String.raw`.*\S.*`}/></label>
      {kind==='manual' && <HabitStyle/>}
      {kanban && <>
        <label>Tablero<select required name="board_id" value={board} onChange={e=>{setBoard(e.target.value);setSelected([])}}>
          <option value="">Selecciona un tablero</option>
          {Array.from(boards,([id,name])=><option value={id} key={id}>{name}</option>)}
        </select></label>
        {!boards.size && <Link to="/kanban">Crear un tablero →</Link>}
        {kind==='tasks' && board && <fieldset>
          <legend>Tareas que deben estar en Hecho</legend>
          {!tasks.length && <p>Añade tareas al tablero para seleccionarlas.</p>}
          {tasks.map(t=><label key={t.id} className="g-check">
            <input type="checkbox" checked={selected.includes(t.id)} onChange={e=>
              setSelected(e.target.checked?[...selected,t.id]:selected.filter(id=>id!==t.id))}/>{t.text}
          </label>)}
        </fieldset>}
        <p>{kind==='task_count'?'Cada tarea que pases a Hecho cuenta una vez por día.':
          'Se registra al completar las tareas en Hecho. Para objetivos de una sola vez, elige un día.'}</p>
      </>}
      {kind==='alarm' && <>
        {alarms.length>0 && <label>Usar una alarma como plantilla<select defaultValue="" onChange={e=>{
          const alarm=alarms.find(a=>a.id===e.target.value)
          if(alarm){setTime(alarm.alarmTime);setTitle(alarm.alarmName)}
        }}>
          <option value="">Nueva hora</option>
          {alarms.map(a=><option key={a.id} value={a.id}>{a.alarmTime} · {a.alarmName}</option>)}
        </select></label>}
        <label>Aviso diario<input name="alarm_time" required type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
        <p>Con la aplicación abierta recibirás un aviso independiente. Confirma el hábito en el aviso o desde Inicio.</p>
      </>}
      {quantity && <GoalNumber key={'quota-'+kind} name="quota" max={10000}
        label={kind.endsWith('_minutes')?'Minutos al día':'Cantidad al día'} initial={kind.endsWith('_minutes')?25:1}/>}
      <GoalNumber key={kind} label="Días consecutivos" name="target" max={3650} initial={['board','tasks'].includes(kind)?1:7}/>
      {goalError && <p role="alert">{goalError}</p>}
      <button className="create" disabled={goalBusy||(kind==='tasks'&&!selected.length)}>Crear meta</button>
    </form>
  </Dialog>
}

export function GoalCard({goal:g}) {
  const {changeGoal,goalBusy:busy,goalError}=useOutletContext()
  const [action,setAction]=useState('')
  const manual=['manual','alarm'].includes(g.kind)
  const board=['tasks','board','task_count'].includes(g.kind)
  const won=g.best>=g.target
  const number=won?Math.max(g.target,g.streak):g.streak
  const path=board?'/kanban/'+g.board_id:g.kind.startsWith('focus')?'/pomodoro':'/meditation'
  async function submit(e) {
    e.preventDefault()
    const values=Object.fromEntries(new FormData(e.currentTarget))
    if(await changeGoal('PATCH',g.id,{action,...values})) setAction('')
  }
  return <article>
    <Dropdown heading label={<>
      <span className={'kind-art goal-thumb '+scene(g.kind)} style={g.kind==='manual'?{color:g.color}:undefined}>
        <ToolIllustration tool={g.kind==='manual'?g.illustration || 'habit':scene(g.kind)}/>
      </span>
      <span>{g.title}</span>
    </>}>{collapse=>
      <div className="goal-actions">
        {g.kind==='manual' && <button type="button" onClick={()=>{collapse();setAction('style')}}>Personalizar</button>}
        <button disabled={busy} aria-label={'Archivar '+g.title}
          onClick={()=>{collapse();setAction('archive')}}>Archivar</button>
        <button disabled={busy} className="remove" aria-label={'Eliminar '+g.title}
          onClick={()=>{collapse();setAction('delete')}}>Eliminar</button>
      </div>}
    </Dropdown>
    <p>{kinds[g.kind]} {g.alarm_time?.slice(0,5)}</p>
    {!manual && <p>{g.done?'✓ Cumplida hoy':'Progreso'} · {g.progress} / {g.quota} {g.kind.endsWith('minutes')?'min':''}</p>}
    <p>{g.streak} {g.streak===1?'día':'días'} en racha · Objetivo de {g.target} · {Math.min(100,Math.floor(100*number/g.target))}%</p>
    <progress aria-label={g.title} max={g.target} value={Math.min(number,g.target)}/>
    {manual ? <button disabled={busy} aria-pressed={g.done} onClick={()=>changeGoal('PATCH',g.id,{done:!g.done})}>
      {g.done?'✓ Hoy cumplí · Deshacer':'Marcar como cumplida hoy'}</button> :
      board && !g.board_id ? <p>El tablero ya no existe.</p> : <Link to={path}>Abrir {board?'tablero':g.kind.startsWith('focus')?'Pomodoro':'Meditación'} →</Link>}
    {won && <div className="milestone">
      <strong>Meta alcanzada · Récord de {g.best} {g.best===1?'día':'días'}</strong>
      {g.target<3650 && <button onClick={()=>setAction('extend')}>Ampliar meta</button>}
      <button onClick={()=>setAction('award')}>Guardar logro</button>
    </div>}
    {(action==='archive'||action==='delete') && <ConfirmDialog
      title={action==='delete'?'¿Eliminar esta meta?':'¿Archivar esta meta?'}
      confirmLabel={action==='delete'?'Eliminar meta':'Archivar'} danger={action==='delete'}
      busy={busy} error={goalError} onCancel={()=>setAction('')}
      onConfirm={()=>changeGoal('DELETE',g.id,{permanent:action==='delete'})}>
      {action==='delete'
        ? 'Se eliminarán «'+g.title+'» y sus días cumplidos. Tu racha podría cambiar. Esta acción no se puede deshacer.'
        : '«'+g.title+'» dejará de aparecer en tus metas. Conservarás los días cumplidos en tu historial.'}
    </ConfirmDialog>}
    {['style','extend','award'].includes(action) && <Dialog title={action==='style'?'Personalizar hábito':action==='extend'?'Ampliar meta':'Guardar logro'} close={()=>setAction('')}>
      <form onSubmit={submit}>
        <strong>{g.title}</strong>
        {action==='style'?<HabitStyle goal={g}/>:action==='extend'?<GoalNumber label="Nuevo objetivo de días consecutivos"
          name="target" min={g.target+1} max={3650} initial={Math.min(3650,Math.max(g.best,g.target)+7)}/>:<>
          <p>La meta pasará a Logros en tu perfil. Se conservarán los días cumplidos.</p>
          <label>Visibilidad<select name="public" defaultValue="false">
            <option value="false">Personal</option><option value="true">Público mediante enlace</option>
          </select></label>
          <p>Quien tenga el enlace público verá el título, los días y la fecha del logro.</p>
        </>}
        {goalError && <p role="alert">{goalError}</p>}
        <button className="create" disabled={busy}>Guardar</button>
      </form>
    </Dialog>}
  </article>
}
