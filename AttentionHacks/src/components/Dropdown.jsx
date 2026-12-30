import {useEffect,useRef,useState} from 'react'

export function Chevron() {
  return <svg className="goal-chevron" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
    <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}

export default function Dropdown({label,ariaLabel,heading=false,children}) {
  const [open,setOpen]=useState(false)
  const root=useRef(null)
  const trigger=useRef(null)
  useEffect(()=>{
    if(!open) return
    function outside(e) {
      if(!root.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown',outside)
    return ()=>document.removeEventListener('pointerdown',outside)
  },[open])
  function close() {
    setOpen(false)
    trigger.current.focus()
  }
  const button=<button type="button" className="goal-trigger" ref={trigger}
    aria-label={ariaLabel} aria-expanded={open} onClick={()=>setOpen(!open)}>{label}<Chevron/></button>
  return <div className="goal-dropdown" ref={root}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false)}}
    onKeyDown={e=>{
      if(open && e.key==='Escape'){e.preventDefault();close()}
    }}>
    {heading?<h3>{button}</h3>:button}
    {open && children(close)}
  </div>
}

