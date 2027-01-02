// Shared palette and proportions keep the scenes legible at card size.
const ink = '#183c40'
const peach = '#f0ac81'
const clay = '#b96543'

function Desk() {
  return <g>
    <path fill={ink} d="M17 143h207v6H17zM34 149h6v24h-6zm166 0h6v24h-6z"/>
    <path fill="currentColor" opacity=".3" d="M41 149h159v5H41z"/>
  </g>
}

function Kanban() {
  return <>
    <rect x="112" y="25" width="99" height="132" rx="10" fill="currentColor"/>
    <rect x="118" y="31" width="87" height="120" rx="6" fill="white"/>
    <path fill={ink} d="M143 22h12a7 7 0 0 1 14 0h12v15h-38z"/>
    {[52,85,118].map(y=><g key={y} transform={'translate(131 '+y+')'}>
      <rect width="17" height="17" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/>
      <path d="M26 5h34m-34 8h20" stroke={ink} strokeWidth="3" opacity=".45"/>
      {y<118 && <path d="m4 8 5 5L21 -1" fill="none" stroke="currentColor" strokeWidth="4"/>}
    </g>)}
    <path fill={ink} d="M60 47C36 45 45 76 24 86 2 98 11 135 55 125l26-58z"/>
    <circle cx="50" cy="50" r="16" fill={ink}/>
    <path fill={clay} d="M60 66h20l-2 26-16 7-9-9z"/>
    <path fill={peach} d="M57 50q32-25 36 6l5 11-5 1q0 17-17 12L60 69z"/>
    <path fill={ink} d="M60 77Q36 56 61 38q24-16 34 13l-17-1q-3 12-14 15z"/>
    <circle cx="66" cy="65" r="5" fill={peach}/>
    <path d="M87 60v2" stroke={ink} strokeWidth="2.5"/>
    <path fill="currentColor" d="M53 83q12 11 25 5 19 9 20 43l7 35H29l4-54q1-21 20-29"/>
    <path fill={peach} d="M101 121 123 98l4-9 10-6 5 7-8 12-21 33z"/>
    <path d="m125 103 22-25" stroke={ink} strokeWidth="4"/>
    <path fill="#80d2af" d="M59 104q12-11 22 3l14 14 18-15 15 15-26 28q-8 7-17 0l-28-27q-6-10 2-18"/>
    <path d="m56 123 26 28" stroke={ink} strokeWidth="2" fill="none"/>
  </>
}

function Pomodoro() {
  return <>
    <rect x="19" y="92" width="57" height="69" rx="18" fill={ink}/>
    <path fill={clay} d="M65 58 61 86 83 92 84 68z"/>
    <path fill={peach} d="M64 35q36-6 36 21l4 12-6-1q-1 21-22 8L62 57z"/>
    <path fill={ink} d="M63 72Q39 53 56 36q-3-18 20-15 20-10 29 3 10 25-22 22l-6 16-6-5z"/>
    <circle cx="70" cy="59" r="6" fill={peach}/>
    <path d="m79 54 24 5m-18-3q0 14 11 10l3-8" stroke={ink} fill="none" strokeWidth="2.5"/>
    <path fill="currentColor" d="M60 78 83 85Q105 90 111 143H34q2-51 26-65"/>
    <path fill={peach} d="M90 130h29q15-6 22 11H87z"/>
    <path fill="#f8ad65" d="M50 103q10-16 25-2l10 24 20 2v16H68q-9 0-13-13z"/>
    <circle cx="177" cy="46" r="31" fill="white" stroke="currentColor" strokeWidth="5"/>
    <path fill="#ffcd97" d="M177 21a25 25 0 0 1 13 46l-13-21z"/>
    <path d="M177 28v18l12 8m-17-47h10m-5 0v6" stroke={ink} strokeWidth="4" fill="none"/>
    <path fill={ink} d="M112 138h25l13-47h68l-15 52h-91z"/>
    <path fill="#446669" d="m155 92-13 45h61l13-45z"/>
    <circle cx="179" cy="114" r="5" fill="white"/>
    <Desk/>
  </>
}

function Meditation() {
  return <>
    <path d="M78 93H49q-22 0-12 27l14 42h38z" fill={ink}/>
    <path fill={ink} d="M74 85q-26-59 16-59 34-5 33 41l7 40H68z"/>
    <circle cx="68" cy="33" r="19" fill={ink}/>
    <path fill="#c77955" d="M83 63h21v33H81z"/>
    <path fill="#e99a70" d="M81 54q14-1 20-17l15 14 6 12-6 1q0 24-22 12L81 66z"/>
    <circle cx="81" cy="60" r="5" fill="#e99a70"/>
    <path d="M104 55q4 4 8 0m-4 14 6 1" stroke={ink} strokeWidth="2" fill="none"/>
    <path d="M132 59q18 1 24-12t17-8q9 10-4 12m-35 17h48m-52 8q14 1 21 10t18 3" fill="none" stroke="currentColor" strokeWidth="3"/>
    <path fill="currentColor" d="M81 83q13 21 24 1 24 6 32 59H48q4-53 33-60"/>
    <path fill="#e99a70" d="m69 123 27-14 7-10 15-2-1 8-11 11-26 21z"/>
    <path fill="#b2a8de" d="M59 103q11-9 18 7l-1 7 10-5 12 19-20 11H56q-11-13 3-39"/>
    <path fill="#e99a70" d="M111 133q28-2 43 1l9 9h-52z"/>
    <path fill="#b2a8de" d="m102 127 36 2v14h-36z"/>
    <path fill={ink} d="M194 123q-26-9-26-30 20 6 26 30m1 0q-9-29 8-42 8 20-8 42m2 0q6-21 25-20-6 17-25 20"/>
    <path fill="currentColor" d="M177 119h36l-5 24h-26z"/>
    <Desk/>
  </>
}

function Alarms() {
  return <>
    <path fill={ink} d="M57 78Q25 44 56 31q39-21 45 22L89 80z"/>
    <path fill={clay} d="M59 62h22l3 29-26 5z"/>
    <path fill="#d88861" d="M61 55q15-2 20-16l15 11 6 12-6 2q0 22-19 13L61 65z"/>
    <circle cx="61" cy="60" r="5" fill="#d88861"/>
    <path stroke={ink} d="M87 51h6m-4 6v2" strokeWidth="2.5"/>
    <path d="m116 45 10-8m-18-2 4-12m9 34 12-1" stroke="currentColor" strokeWidth="4"/>
    <path fill="currentColor" d="M55 80q18 15 28 3 22 6 25 58l-5 25H20q-3-70 35-86"/>
    <path fill="#d88861" d="m95 126 26-25 8-16 10-1 5 10-13 15-22 33z"/>
    <path fill={ink} d="m122 69 24-5 7 36-24 5z"/>
    <path d="m131 84 5 4 7-12" fill="none" stroke="white" strokeWidth="3"/>
    <path fill="#88c6e0" d="M51 111q8-15 23-3l16 15 18-13 14 19-23 21q-9 7-19 0l-27-22q-7-6-2-17"/>
    <path fill={ink} d="m163 86-8-6q11-18 23-6l-6 9zm41 0 10-8q-12-16-23-5l6 10z"/>
    <path stroke={ink} d="m172 124-7 12m29-12 7 12" strokeWidth="5"/>
    <circle cx="183" cy="105" r="25" fill="white" stroke="currentColor" strokeWidth="6"/>
    <path d="M183 89v16l11 5" fill="none" stroke={ink} strokeWidth="4"/>
    <path d="M218 89q7 9 4 20m4-30q13 17 8 34" fill="none" stroke="currentColor" strokeWidth="3"/>
    <path fill={ink} d="M142 137h88v6h-88zm9 6h6v24h-6zm66 0h6v24h-6z"/>
  </>
}

function Calendar() {
  return <>
    <rect x="29" y="31" width="169" height="129" rx="16" fill={ink} opacity=".14"/>
    <rect x="25" y="26" width="169" height="129" rx="16" fill="white"/>
    <path d="M25 60V42q0-16 16-16h137q16 0 16 16v18z" fill="currentColor"/>
    <path d="M59 17v22m101-22v22" stroke={ink} strokeWidth="9"/>
    {Array.from({length:28},(_,i)=>
      <rect key={i} x={39+21*(i%7)} y={70+20*Math.floor(i/7)} width="14" height="13"
          rx="4" fill={i===5?'#df4444':'#f8e5e5'}/>
    )}
    <rect x="38" y="109" width="37" height="15" rx="5" fill="#f57575"/>
    <path d="M122 89c-9-8-25-3-25 8s17 15 24 6q5-6 1-11"
      fill="none" stroke="currentColor" strokeWidth="3.5"/>
    <path fill={peach} d="M183 144l-22-13-22-21-11-22q-4-7 2-12l12-10q6-5 14-2l24 10q8 3 12 12l15 34z"/>
    <path fill={clay} d="M164 82l-15-7-16 14 9 12z"/>
    <path fill="#dc885d" d="M144 88q-5-3-10 2l-4 6q-4 7 4 12l4 2q-1 7 7 10 0 6 7 9l19 5 13-20z"/>
    <path fill="none" stroke={clay} strokeWidth="1.7" d="m138 110 6-6m1 16 8-8"/>
    <g transform="rotate(-37 114 104)">
      <path fill="#f3c495" d="M114 104l17-6v12z"/>
      <path fill={ink} d="M114 104l7-2.5v5z"/>
      <rect x="131" y="98" width="91" height="12" rx="2" fill="#f8ad65"/>
      <path fill="#ce703a" d="M131 106h91v4h-91z"/>
      <rect x="213" y="98" width="12" height="12" rx="4" fill={ink}/>
      <path stroke="white" strokeWidth="3" d="M210 98v12"/>
    </g>
    <path fill={peach} d="M206 120l-17-32q-5-9-16-12l-9-2q-6-1-8 4l-2 7-9-4c-9-4-15 7-8 14l15 13q5 16 16 24l16 12z"/>
    <path d="m154 85 13 5m-29 6 14 12" stroke={clay} strokeWidth="1.6" fill="none"/>
    <path fill="currentColor" d="M173 145l33-34 31 31-30 33h-5z"/>
    <path d="M177 149l33-34" stroke="#f57575" strokeWidth="9"/>
  </>
}

function Habit() {
  return <>
    <rect x="48" y="36" width="148" height="126" rx="20" fill={ink}/>
    <rect x="44" y="31" width="148" height="126" rx="20" fill="white"/>
    <path d="M44 70V51q0-20 20-20h108q20 0 20 20v19Z" fill="currentColor"/>
    <path d="M80 22v24m76-24v24" stroke={ink} strokeWidth="11"/>
    <circle cx="118" cy="112" r="34" fill="#cef2de"/>
    <path d="m98 111 14 14 27-30" stroke="currentColor" strokeWidth="10" fill="none"/>
  </>
}

const scenes = {calendario:Calendar,habit:Habit,kanban:Kanban,pomodoro:Pomodoro,meditation:Meditation,alarms:Alarms}

export default function ToolIllustration({tool}) {
  const Scene = scenes[tool]
  return <svg viewBox="0 0 240 180" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="121" cy="99" rx="108" ry="76" fill="currentColor" opacity=".11"/>
    <Scene/>
  </svg>
}
