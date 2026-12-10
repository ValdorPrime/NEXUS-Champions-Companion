import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, CircleDot, Compass, Cpu, Layers3, Menu, Plus, Search, Shield, Swords, Target, Trash2, Download, Save, X, Database, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react'
import './style.css'

type Section = 'overview' | 'builder' | 'pokedex' | 'calculator' | 'regulations'
type StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe'
type StatPoints = Record<StatKey, number>
type Slot = { species: string; nickname: string; item: string; ability: string; alignment: string; moves: string[]; sp: StatPoints }
type Team = { id: number; name: string; format: 'Singles' | 'Doubles'; slots: Slot[] }
type PokemonEntry = { name: string; dexNumber: number; types: string[]; form: string; abilities: Record<string,string>; championsVerified?: boolean }
type StatEntry = { name: string; dexNumber: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number; total: number }
type MoveEntry = { name: string; type: string; category: string; power: number; accuracy: number | null; pp: number; inChampions: boolean; description?: string }
type AbilityEntry = { name: string; description: string }
type ItemEntry = { name: string; description: string }
type LearnsetEntry = { moves: { name: string }[] }
type GameData = { roster: PokemonEntry[]; stats: StatEntry[]; moves: MoveEntry[]; abilities: AbilityEntry[]; items: ItemEntry[]; learnsets: Record<string,LearnsetEntry> }
const statKeys: StatKey[] = ['hp','atk','def','spa','spd','spe']
const statLabels: Record<StatKey,string> = { hp:'PS', atk:'Ataque', def:'Defensa', spa:'At. Esp.', spd:'Def. Esp.', spe:'Velocidad' }
const zeroSP = (): StatPoints => ({ hp:0, atk:0, def:0, spa:0, spd:0, spe:0 })
const normalizeSP = (raw?: Partial<StatPoints>): StatPoints => { const result=zeroSP(); let remaining=66; statKeys.forEach(k=>{const value=Math.max(0,Number(raw?.[k])||0);result[k]=Math.min(32,remaining,value);remaining-=result[k]});return result }
const emptySlot = (): Slot => ({ species:'', nickname:'', item:'', ability:'', alignment:'', moves:['','','',''], sp:zeroSP() })
const normalizeSlot = (slot: Partial<Slot> = {}): Slot => ({
  species: typeof slot.species === 'string' ? slot.species : '',
  nickname: typeof slot.nickname === 'string' ? slot.nickname : '',
  item: typeof slot.item === 'string' ? slot.item : '',
  ability: typeof slot.ability === 'string' ? slot.ability : '',
  alignment: typeof slot.alignment === 'string' ? slot.alignment : (typeof (slot as any).nature === 'string' ? (slot as any).nature : ''),
  moves: Array.from({length:4},(_,i)=>typeof slot.moves?.[i] === 'string' ? slot.moves[i] : ''),
  sp: normalizeSP(slot.sp)
})
const rosterAdditionsMD = ['Grumpig','Flygon','Zangoose','Seviper','Kecleon','Regirock','Regice','Registeel','Latias','Mega Latias','Latios','Mega Latios','Porygon-Z','Heatran','Mega Heatran','Regigigas','Cryogonal','Cobalion','Terrakion','Virizion','Greninja (Battle Bond)','Regieleki','Regidrago','Grafaiai','Flamigo','Dondozo','Tatsugiri','Mega Tatsugiri']
const nav: { id: Section; label: string; icon: typeof Compass }[] = [
  { id:'overview',label:'Inicio',icon:Compass }, { id:'builder',label:'Team Builder',icon:Layers3 },
  { id:'pokedex',label:'Pokédex',icon:CircleDot }, { id:'calculator',label:'Calculadora',icon:Activity },
  { id:'regulations',label:'Regulaciones',icon:Shield },
]
const typeDefenses: Record<string,{weak:string[]; resist:string[]; immune:string[]}> = {
  Normal:{weak:['Fighting'],resist:[],immune:['Ghost']}, Fire:{weak:['Water','Ground','Rock'],resist:['Fire','Grass','Ice','Bug','Steel','Fairy'],immune:[]},
  Water:{weak:['Electric','Grass'],resist:['Fire','Water','Ice','Steel'],immune:[]}, Electric:{weak:['Ground'],resist:['Electric','Flying','Steel'],immune:[]},
  Grass:{weak:['Fire','Ice','Poison','Flying','Bug'],resist:['Water','Electric','Grass','Ground'],immune:[]}, Ice:{weak:['Fire','Fighting','Rock','Steel'],resist:['Ice'],immune:[]},
  Fighting:{weak:['Flying','Psychic','Fairy'],resist:['Bug','Rock','Dark'],immune:[]}, Poison:{weak:['Ground','Psychic'],resist:['Grass','Fighting','Poison','Bug','Fairy'],immune:[]},
  Ground:{weak:['Water','Grass','Ice'],resist:['Poison','Rock'],immune:['Electric']}, Flying:{weak:['Electric','Ice','Rock'],resist:['Grass','Fighting','Bug'],immune:['Ground']},
  Psychic:{weak:['Bug','Ghost','Dark'],resist:['Fighting','Psychic'],immune:[]}, Bug:{weak:['Fire','Flying','Rock'],resist:['Grass','Fighting','Ground'],immune:[]},
  Rock:{weak:['Water','Grass','Fighting','Ground','Steel'],resist:['Normal','Fire','Poison','Flying'],immune:[]}, Ghost:{weak:['Ghost','Dark'],resist:['Poison','Bug'],immune:['Normal','Fighting']},
  Dragon:{weak:['Ice','Dragon','Fairy'],resist:['Fire','Water','Electric','Grass'],immune:[]}, Dark:{weak:['Fighting','Bug','Fairy'],resist:['Ghost','Dark'],immune:['Psychic']},
  Steel:{weak:['Fire','Fighting','Ground'],resist:['Normal','Grass','Ice','Flying','Psychic','Bug','Rock','Dragon','Steel','Fairy'],immune:['Poison']},
  Fairy:{weak:['Poison','Steel'],resist:['Fighting','Bug','Dark'],immune:['Dragon']}
}
const types = Object.keys(typeDefenses)
function effectiveness(attackType:string, defendingTypes:string[]) {
  return defendingTypes.reduce((mult,type)=>{
    const row=typeDefenses[type]
    if(!row) return mult
    if(row.immune.includes(attackType)) return 0
    if(row.weak.includes(attackType)) return mult*2
    if(row.resist.includes(attackType)) return mult*0.5
    return mult
  },1)
}
const rawBase='https://raw.githubusercontent.com/otterlyclueless/pokemon-champions-data/main/'
const dataFiles = {
  roster: rawBase+'pokemon/roster.json',
  stats: rawBase+'pokemon/base-stats.json',
  moves: rawBase+'moves/moves.json',
  abilities: rawBase+'abilities/abilities.json',
  items: rawBase+'items/items.json',
  learnsets: rawBase+'learnsets/learnsets.json'
}
function App() {
  const [section,setSection]=useState<Section>('overview')
  const [format,setFormat]=useState<'Singles'|'Doubles'>('Singles')
  const [mobileMenu,setMobileMenu]=useState(false)
  const [teamName,setTeamName]=useState('Mi equipo M-D')
  const [slots,setSlots]=useState<Slot[]>(Array.from({length:6},emptySlot))
  const [editing,setEditing]=useState<number|null>(null)
  const [savedTeams,setSavedTeams]=useState<Team[]>([])
  const [notice,setNotice]=useState('')
  const [dexQuery,setDexQuery]=useState('')
  const [dexType,setDexType]=useState('Todos')
  const [data,setData]=useState<GameData|null>(null)
  const [dataStatus,setDataStatus]=useState<'loading'|'ready'|'error'>('loading')
  const [dataError,setDataError]=useState('')
  const [calcAttacker,setCalcAttacker]=useState('Charizard')
  const [calcDefender,setCalcDefender]=useState('Venusaur')
  const [calcMove,setCalcMove]=useState('Flamethrower')
  const [booting,setBooting]=useState(true)
  const [calcLevel,setCalcLevel]=useState(50)
  const [calcAttackStat,setCalcAttackStat]=useState(150)
  const [calcDefenseStat,setCalcDefenseStat]=useState(120)
  const [calcAttackIV,setCalcAttackIV]=useState(31)
  const [calcDefenseIV,setCalcDefenseIV]=useState(31)
  const [calcDefenderLevel,setCalcDefenderLevel]=useState(50)
  const [calcDefenderHpIV,setCalcDefenderHpIV]=useState(31)
  const [calcDefenderHpEV,setCalcDefenderHpEV]=useState(0)
  const [calcDefenderDefenseEV,setCalcDefenderDefenseEV]=useState(0)
  const [calcAttackEV,setCalcAttackEV]=useState(0)
  const [calcHpPercent,setCalcHpPercent]=useState(100)
  const [calcItemBoost,setCalcItemBoost]=useState(1)
  const [calcWeather,setCalcWeather]=useState('none')
  const [calcTerrain,setCalcTerrain]=useState('none')
  const [calcStatus,setCalcStatus]=useState('none')
  const [hiddenPowerType,setHiddenPowerType]=useState('Dark')
  const [calcBurn,setCalcBurn]=useState(false)

  useEffect(()=>{
    try {
      const stored=JSON.parse(localStorage.getItem('nexus-teams')||'[]')
      if(Array.isArray(stored)) setSavedTeams(stored.map((t:any)=>({...t,slots:Array.from({length:6},(_,i)=>normalizeSlot(t.slots?.[i]))})))
    } catch { setSavedTeams([]) }
  },[])
  useEffect(()=>{
    let active=true
    const load=async()=>{
      setDataStatus('loading'); setDataError('')
      try {
        const entries=await Promise.all(Object.entries(dataFiles).map(async ([key,url])=>{
          const response=await fetch(url)
          if(!response.ok) throw new Error('No se pudo cargar '+key+' ('+response.status+')')
          return [key,await response.json()] as const
        }))
        if(!active) return
        const result=Object.fromEntries(entries) as GameData
        result.moves=result.moves.filter(m=>m.inChampions)
        setData(result); setDataStatus('ready')
      } catch(e) {
        if(!active) return
        setDataStatus('error'); setDataError(e instanceof Error?e.message:'Error cargando la base de datos')
      }
    }
    void load()
    return ()=>{active=false}
  },[])

  useEffect(()=>{
    const timer=window.setTimeout(()=>setBooting(false),1900)
    return ()=>window.clearTimeout(timer)
  },[])
  useEffect(()=>{
    const stage=document.querySelector<HTMLElement>('.champions-ball')
    if(!stage)return
    let frame=0
    const update=()=>{
      if(frame)return
      frame=window.requestAnimationFrame(()=>{
        const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight)
        const progress=Math.min(1,Math.max(0,window.scrollY/max))
        stage.style.setProperty('--scroll-rotation',String(progress*720)+'deg')
        stage.style.setProperty('--scroll-tilt',String(Math.sin(progress*Math.PI*2)*9)+'deg')
        frame=0
      })
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);if(frame)window.cancelAnimationFrame(frame)}
  },[])
  useEffect(()=>{
    const nodes=Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    const pieces=Array.from(document.querySelectorAll<HTMLElement>('.puzzle-piece'))
    if(!('IntersectionObserver' in window)){
      nodes.forEach(node=>node.classList.add('is-visible'))
      pieces.forEach(node=>node.classList.add('piece-visible'))
      return
    }
    const revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
      })
    },{threshold:0.08,rootMargin:'0px 0px -20px 0px'})
    const pieceObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('piece-visible');pieceObserver.unobserve(entry.target)}
      })
    },{threshold:0.08,rootMargin:'0px 0px -12px 0px'})
    nodes.forEach(node=>revealObserver.observe(node))
    pieces.forEach(node=>pieceObserver.observe(node))
    return ()=>{revealObserver.disconnect();pieceObserver.disconnect()}
  },[section])
  const allPokemon=useMemo(()=>{
    const base=data?.roster||[]
    const names=new Set(base.map(p=>p.name.toLowerCase()))
    const extras:PokemonEntry[]=rosterAdditionsMD.filter(n=>!names.has(n.toLowerCase())).map(name=>({name,dexNumber:0,types:[],form:'M-D añadido',abilities:{},championsVerified:false}))
    return [...base,...extras].sort((a,b)=>a.name.localeCompare(b.name))
  },[data])
  const filled=slots.filter(s=>s.species.trim())
  const completeSlots=filled.filter(s=>s.item.trim()&&s.ability.trim()&&s.moves.some(m=>m.trim())).length
  const readiness=filled.length?Math.round(completeSlots/filled.length*100):0
  const spTotals=slots.map(s=>statKeys.reduce((sum,k)=>sum+(Number(s.sp?.[k])||0),0))
  const duplicateSpecies=filled.filter((s,i)=>filled.findIndex(x=>x.species.trim().toLowerCase()===s.species.trim().toLowerCase())!==i).map(s=>s.species)
  const duplicateItems=filled.filter(s=>s.item&&filled.filter(x=>x.item.toLowerCase()===s.item.toLowerCase()).length>1).map(s=>s.item)
  const dexResults=allPokemon.filter(p=>(p.name.toLowerCase().includes(dexQuery.trim().toLowerCase())||String(p.dexNumber).includes(dexQuery.trim()))&&(dexType==='Todos'||p.types.includes(dexType)))
  const updateSlot=(index:number,patch:Partial<Slot>)=>setSlots(old=>old.map((s,i)=>i===index?{...s,...patch}:s))
  const getPokemon=(name:string)=>data?.roster.find(p=>p.name.toLowerCase()===name.toLowerCase())
  const getStats=(name:string)=>data?.stats.find(p=>p.name.toLowerCase()===name.toLowerCase())
  const getLearnedMoves=(name:string)=>data?.learnsets[name]?.moves.map(m=>m.name)||[]
  const getAllowedAbilities=(name:string)=>Object.values(getPokemon(name)?.abilities||{})
  const saveTeam=()=>{
    if(!filled.length){setNotice('Añade al menos un Pokémon antes de guardar.');return}
    const team:Team={id:Date.now(),name:teamName.trim()||'Equipo sin nombre',format,slots:slots.map(normalizeSlot)}
    const next=[team,...savedTeams.filter(t=>t.name!==team.name)]
    setSavedTeams(next);localStorage.setItem('nexus-teams',JSON.stringify(next));setNotice('Equipo guardado en este dispositivo.')
  }
  const loadTeam=(team:Team)=>{setTeamName(team.name);setFormat(team.format);setSlots(Array.from({length:6},(_,i)=>normalizeSlot(team.slots[i])));setNotice('Equipo cargado.')}
  const deleteTeam=(id:number)=>{const next=savedTeams.filter(t=>t.id!==id);setSavedTeams(next);localStorage.setItem('nexus-teams',JSON.stringify(next));setNotice('Equipo eliminado.')}
  const importTeam=async(file:File)=>{
    try{
      const parsed=JSON.parse(await file.text()) as Partial<Team>&{slots?:Partial<Slot>[];name?:string;format?:string}
      if(!Array.isArray(parsed.slots)||parsed.slots.length>6)throw new Error('El archivo debe contener hasta seis espacios.')
      const imported=Array.from({length:6},(_,i)=>normalizeSlot(parsed.slots?.[i]))
      setSlots(imported);setTeamName(typeof parsed.name==='string'?parsed.name.slice(0,60):'Equipo importado')
      setFormat(parsed.format==='Doubles'?'Doubles':'Singles');setSection('builder')
      setNotice('Equipo importado. Comprueba especies, habilidades, movimientos y reglas antes de competir.')
    }catch(e){setNotice('No se pudo importar: '+(e instanceof Error?e.message:'JSON no válido'))}
  }
  const exportTeam=()=>{
    const payload=JSON.stringify({app:'NEXUS Champions Companion',regulation:'M-D',name:teamName,format,slots},null,2)
    const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}))
    const a=document.createElement('a');a.href=url;a.download='nexus-team.json';a.click();URL.revokeObjectURL(url)
    setNotice('Exportación JSON preparada.')
  }
  const teamWeaknesses=useMemo(()=>{
    const counts:Record<string,number>={}
    filled.forEach(slot=>{
      const pokemon=getPokemon(slot.species)
      if(!pokemon?.types.length)return
      types.forEach(type=>{if(effectiveness(type,pokemon.types)>=2)counts[type]=(counts[type]||0)+1})
    })
    return Object.entries(counts).sort((a,b)=>b[1]-a[1])
  },[slots,data])
  const attacker=getPokemon(calcAttacker)
  const defender=getPokemon(calcDefender)
  const attackerMoves=getLearnedMoves(calcAttacker).filter(name=>data?.moves.some(m=>m.name===name))
  const selectedMove=data?.moves.find(m=>m.name===calcMove)
  const effectiveMoveType=selectedMove?.name.toLowerCase().includes('hidden power')?hiddenPowerType:selectedMove?.type||'Normal'
  const calcEffect=selectedMove&&selectedMove.category!=='Status'&&defender?effectiveness(effectiveMoveType,defender.types):1
  const calcStab=!!(attacker?.types.includes(effectiveMoveType))
  const defenderBaseStats=getStats(calcDefender)
  const defenderBaseHP=Number(defenderBaseStats?.hp)||100
  const defenderBaseDefense=Number(selectedMove?.category==='Special'?defenderBaseStats?.spd:defenderBaseStats?.def)||calcDefenseStat
  const defenderMaxHP=Math.max(1,Math.floor(((2*defenderBaseHP+calcDefenderHpIV+Math.floor(calcDefenderHpEV/4))*calcDefenderLevel)/100)+calcDefenderLevel+10)
  const defenderDefenseStat=Math.max(1,Math.floor(((2*defenderBaseDefense+calcDefenseIV+Math.floor(calcDefenderDefenseEV/4))*calcDefenderLevel)/100)+5)
  const attackStat=Math.max(1,calcAttackStat+Math.floor(calcAttackIV/31*8)+Math.floor(calcAttackEV/4))
  const defenseStat=defenderDefenseStat||Math.max(1,calcDefenseStat)
  const currentTargetHP=Math.max(0,Math.min(defenderMaxHP,Math.round(defenderMaxHP*calcHpPercent/100)))
  const weatherBoost=(calcWeather==='sun'&&effectiveMoveType==='Fire')||(calcWeather==='rain'&&effectiveMoveType==='Water')?1.5:(calcWeather==='sun'&&effectiveMoveType==='Water')||(calcWeather==='rain'&&effectiveMoveType==='Fire')?0.5:1
  const terrainBoost=calcTerrain===effectiveMoveType?1.3:1
  const burnPenalty=(calcBurn||calcStatus==='burn')&&selectedMove?.category==='Physical'?0.5:1
  const baseDamage=selectedMove&&selectedMove.power>0?Math.floor((Math.floor((2*calcLevel/5+2)*selectedMove.power*attackStat/defenseStat)/50)+2):0
  const damageModifier=(calcStab?1.5:1)*calcEffect*calcItemBoost*weatherBoost*terrainBoost*burnPenalty
  const estimatedDamage=baseDamage>0?Math.max(1,Math.floor(baseDamage*damageModifier)):0
  const damageMin=estimatedDamage?Math.max(1,Math.floor(estimatedDamage*0.85)):0
  const damageMax=estimatedDamage
  const remainingHP=Math.max(0,currentTargetHP-estimatedDamage)
  const estimatedRemaining=Math.round(remainingHP/defenderMaxHP*100)
  const addPokemon=(name:string)=>{
    setSlots(old=>{const i=old.findIndex(s=>!s.species);if(i<0){setNotice('Tu equipo ya tiene seis Pokémon.');return old}return old.map((s,j)=>j===i?{...s,species:name}:s)})
    setSection('builder');setNotice('Pokémon añadido al primer espacio disponible.')
  }
  const currentSlot=editing===null?null:slots[editing]
  const currentMoves=currentSlot?getLearnedMoves(currentSlot.species).filter(name=>data?.moves.some(m=>m.name===name)):[]
  const currentAbilities=currentSlot?getAllowedAbilities(currentSlot.species):[]

  return <div className="app-shell">
    {booting&&<div className="boot-screen" role="status" aria-label="Preparando Pokémon Champions"><div className="boot-pokeball"><span/></div><b>POKÉMON <em>CHAMPIONS</em></b><small>PREPARANDO EL CAMPO DE BATALLA</small><div className="boot-track"><span/></div><div className="boot-status">CARGANDO DATOS · EQUIPOS · REGULACIONES</div></div>}
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <button className="brand" onClick={()=>setSection('overview')} aria-label="Ir al inicio"><span className="brand-mark"><span/></span><span><b>NEXUS</b><small>CHAMPIONS COMPANION</small></span></button>
      <button className="mobile-menu" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Abrir menú"><Menu size={21}/></button>
      <nav className={mobileMenu?'nav open':'nav'}>{nav.map(item=><button key={item.id} className={section===item.id?'nav-link active':'nav-link'} onClick={()=>{setSection(item.id);setMobileMenu(false)}}><item.icon size={16}/>{item.label}</button>)}</nav>
      <div className="top-status"><span className="status-dot"/> SISTEMA EN LÍNEA <span className="avatar">N</span></div>
    </header>
    <main>
      <section className="hero reveal"><div className="hero-grid"/>
        <div className="hero-copy"><div className="eyebrow"><span/> COMPETITIVE INTELLIGENCE PLATFORM <span className="eyebrow-line"/></div>
          <p className="hero-kicker">POKÉMON CHAMPIONS · COMPETITIVE HUB</p>
          <p className="hero-description">Construye equipos para Pokémon Champions, estudia coberturas y prepara cada regulación.</p>
          </div>
        <div className="hero-art champions-arena pokeball-stage" aria-label="Ultra Ball tridimensional de Pokémon Champions"><h1 className="hero-wordmark">NEXUS</h1>
          <div className="energy-line energy-line-a"/><div className="energy-line energy-line-b"/><div className="energy-line energy-line-c"/>
          <div className="arena-ring arena-ring-one"/><div className="arena-ring arena-ring-two"/><div className="arena-ring arena-ring-three"/>
          <div className="ball-shadow"/>
          <div className="champions-emblem"><div className="champions-ball"><span/></div></div>
          <div className="ball-glint"/>
          <div className="arena-caption"><b>POKÉMON</b><strong>CHAMPIONS</strong><span>COMPETITIVE BATTLE ARENA</span></div>
          <div className="arena-floor"/>
          <div className="hero-actions orbit-actions">
            <button className="hero-action-card" onClick={()=>setSection('builder')}><span className="action-card-icon"><Layers3 size={22}/></span><span><small>01 / TEAM CONSTRUCTION</small><b>CREAR EQUIPO</b><em>Diseña tu alineación</em></span><ArrowUpRight className="action-card-arrow" size={19}/></button>
            <button className="hero-action-card dex-action-card" onClick={()=>setSection('pokedex')}><span className="action-card-icon"><CircleDot size={22}/></span><span><small>02 / CHAMPIONS DEX</small><b>EXPLORAR POKÉDEX</b><em>Descubre Pokémon y formas</em></span><ArrowUpRight className="action-card-arrow" size={19}/></button>
          </div>
        </div>
      </section>
      <section className="format-strip reveal"><button className={format==='Singles'?'format-choice selected':'format-choice'} onClick={()=>setFormat('Singles')}><Swords size={20}/><span><small>FORMATO DE COMBATE</small><b>SINGLES</b></span><i/></button><button className={format==='Doubles'?'format-choice selected':'format-choice'} onClick={()=>setFormat('Doubles')}><Target size={20}/><span><small>FORMATO DE COMBATE</small><b>DOUBLES</b></span><i/></button></section>

      {section==='overview'&&<section className="modules reveal">
        <div className="section-heading"><div><p className="eyebrow">POKÉMON CHAMPIONS / TRAINER HUB</p><h2>PREPARA TU<br/><em>PRÓXIMO COMBATE.</em></h2></div></div>
        <div className="module-grid">
          <button className="module-card featured puzzle-piece" onClick={()=>setSection('builder')}><span className="card-number">01 / BUILD</span><Layers3 size={25}/><h3>TEAM<br/>BUILDER</h3><p>Construye equipos con puntos de estadísticas y movimientos.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card puzzle-piece" onClick={()=>setSection('pokedex')}><span className="card-number">02 / DISCOVER</span><CircleDot size={25}/><h3>CHAMPIONS<br/>DEX</h3><p>Busca especies, formas, tipos, habilidades y estadísticas.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card puzzle-piece" onClick={()=>setSection('calculator')}><span className="card-number">03 / ANALYZE</span><Activity size={25}/><h3>TYPE &<br/>DAMAGE LAB</h3><p>Comprueba efectividad, STAB y potencia de movimientos.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card puzzle-piece" onClick={()=>setSection('regulations')}><span className="card-number">04 / CURRENT RULES</span><Shield size={25}/><h3>REGULATION<br/>CENTER</h3><p>Consulta duración, cláusulas y cambios de M-D.</p><span className="card-arrow"><ArrowUpRight/></span></button>
        </div>
        <div className="data-status-card"><div><Database size={18}/><span>CHAMPIONS DATA LINK</span></div>{dataStatus==='ready'?<strong className="data-ready"><CheckCircle2 size={16}/> CONECTADA · {data?.roster.length||0} FORMAS EN EL SNAPSHOT</strong>:dataStatus==='loading'?<strong><RefreshCw size={15} className="spin"/> CARGANDO DATOS COMPETITIVOS…</strong>:<strong className="data-error"><AlertTriangle size={16}/> DATOS NO DISPONIBLES</strong>}<p>Datos comunitarios de referencia, snapshot 1.1 (16 abr 2026). No equivalen a una lista oficial completa de la regulación M-D.</p></div>
      </section>}

      {section!=='overview'&&<section className="workspace reveal">
        <div className="workspace-top"><div><p className="eyebrow">NEXUS / MODULE</p><h2>{nav.find(n=>n.id===section)?.label}<em>.</em></h2></div><span className="prototype-tag">{section==='builder'?'TEAM BUILDER / BETA':section==='pokedex'?'DATABASE / REFERENCE':section==='calculator'?'BATTLE LAB / BETA':'REGULATION / M-D'}</span></div>

        {section==='builder'&&<div className="builder-panel">
          <div className="builder-toolbar"><div><span className="muted-label">FORMATO</span><strong>{format}</strong></div><div><span className="muted-label">POKÉMON AÑADIDOS</span><strong>{filled.length} / 6</strong></div><div><span className="muted-label">FICHAS CON DATOS</span><strong>{completeSlots} / {filled.length}</strong></div><div className="team-name-field"><span className="muted-label">NOMBRE DEL EQUIPO</span><input value={teamName} onChange={e=>setTeamName(e.target.value)} aria-label="Nombre del equipo"/></div><button className="outline-btn" onClick={()=>setFormat(format==='Singles'?'Doubles':'Singles')}>CAMBIAR FORMATO</button></div>
          <div className="team-readiness"><div className="readiness-copy"><span className="muted-label">PREPARACIÓN DE DATOS</span><strong>{readiness}%</strong></div><div className="readiness-track"><span style={{width:readiness+'%'}}/></div><p>Una ficha cuenta si tiene objeto, habilidad y al menos un movimiento. No es una puntuación competitiva.</p></div>
          <div className="team-slots">{slots.map((slot,i)=><button className={slot.species?'team-slot occupied puzzle-piece':'team-slot puzzle-piece'} key={i} onClick={()=>setEditing(i)}><span>0{i+1}</span>{slot.species?<>{getPokemon(slot.species)?.dexNumber? <img className="slot-pokemon-sprite" src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${getPokemon(slot.species)?.dexNumber}.png`} alt={slot.species} loading="lazy" onError={e=>{e.currentTarget.style.display="none"}}/>:null}<b className="slot-species">{slot.nickname||slot.species}</b><small>{slot.item||'Sin objeto asignado'}</small><em>EDITAR</em></>:<><Plus size={24}/><b>AÑADIR POKÉMON</b></>}</button>)}</div>
          <div className="builder-actions"><button className="primary-btn" onClick={saveTeam}><Save size={16}/> GUARDAR EQUIPO</button><button className="outline-btn" onClick={exportTeam}><Download size={15}/> EXPORTAR JSON</button><label className="outline-btn import-team-btn"><Download size={15}/> IMPORTAR JSON<input type="file" accept="application/json,.json" onChange={e=>{const file=e.target.files?.[0];if(file)void importTeam(file);e.currentTarget.value=''}}/></label><button className="outline-btn" onClick={()=>{setSlots(Array.from({length:6},emptySlot));setNotice('Equipo nuevo listo.')}}>LIMPIAR EQUIPO</button></div>
          {(duplicateSpecies.length>0||duplicateItems.length>0)&&<div className="validation-warning">Posibles conflictos: {duplicateSpecies.length>0&&'hay especies repetidas. '}{duplicateItems.length>0&&'hay objetos repetidos. '}Confirma las cláusulas del formato antes de competir.</div>}
          <div className="team-analysis"><div className="analysis-heading"><div><span className="muted-label">TEAM INTELLIGENCE</span><h3>ANÁLISIS DEFENSIVO</h3></div><span>{filled.length} / 6 ANALIZADOS</span></div>{filled.length===0?<p>Añade Pokémon para ver debilidades compartidas.</p>:teamWeaknesses.length===0?<p>No se detectan debilidades x2 o x4 en las especies con tipos cargados.</p>:<div className="weakness-list">{teamWeaknesses.slice(0,10).map(([type,count])=><div key={type}><b>{type}</b><span>{count} Pokémon débiles</span><i style={{width:Math.min(100,count/Math.max(1,filled.length)*100)+'%'}}/></div>)}</div>}<p className="analysis-footnote">Análisis basado solo en tipos defensivos. No contempla habilidades, objetos, movimientos, clima, teratipos ni efectos de combate.</p></div>
          <div className="sp-overview"><div className="analysis-heading"><div><span className="muted-label">CHAMPIONS TRAINING</span><h3>PUNTOS DE ESTADÍSTICAS</h3></div><span>66 TOTAL · 32 MÁX. POR ATRIBUTO</span></div><div className="sp-team-grid">{slots.map((slot,i)=>slot.species?<div key={i}><b>{slot.species}</b><span>{spTotals[i]} / 66 SP</span><div className="readiness-track"><span style={{width:Math.min(100,spTotals[i]/66*100)+'%'}}/></div></div>:null)}</div><p className="analysis-footnote">Distribución editable por Pokémon. La fórmula exacta de estadísticas finales no se calcula todavía; introduce y contrasta los valores con el juego.</p></div>
          {notice&&<p className="notice">{notice}</p>}
          <p className="notice">Los datos importados sirven como referencia inicial. La legalidad de M-D y los detalles de cada Pokémon deben confirmarse con el juego y la regulación vigente.</p>
          <div className="saved-teams"><h3>EQUIPOS GUARDADOS <span>{savedTeams.length}</span></h3>{savedTeams.length===0?<p>Aún no tienes equipos guardados.</p>:savedTeams.map(t=><div className="saved-team" key={t.id}><button onClick={()=>loadTeam(t)}><b>{t.name}</b><small>{t.format} · {t.slots.filter(s=>s.species).length} Pokémon</small></button><button className="delete-team" onClick={()=>deleteTeam(t.id)} aria-label={'Eliminar '+t.name}><Trash2 size={16}/></button></div>)}</div>
        </div>}

        {section==='pokedex'&&<div className="dex-panel">
          <div className="dex-intro"><div><span className="muted-label">BASE DE DATOS / FORMAS Y ESTADÍSTICAS</span><h3>CHAMPIONS <em>DEX</em></h3><p>Busca entre las formas del snapshot disponible y las incorporaciones M-D añadidas como referencia. Los datos no equivalen al roster completo actual.</p></div><div className="dex-count"><b>{dexResults.length}</b><span>RESULTADOS</span></div></div>
          <div className="dex-search"><Search size={17}/><input value={dexQuery} onChange={e=>setDexQuery(e.target.value)} placeholder="Buscar Pokémon o número..." aria-label="Buscar Pokémon"/>{dexQuery&&<button onClick={()=>setDexQuery('')} aria-label="Limpiar búsqueda"><X size={15}/></button>}</div>
          <div className="dex-filters"><select value={dexType} onChange={e=>setDexType(e.target.value)}><option>Todos</option>{types.map(t=><option key={t}>{t}</option>)}</select><span>{dataStatus==='ready'?'DATOS CARGADOS':'DATOS '+(dataStatus==='loading'?'CARGANDO':'NO DISPONIBLES')}</span></div>
          {dataStatus==='error'&&<div className="validation-warning">{dataError}. El constructor local sigue disponible, pero no se cargarán las sugerencias.</div>}
          <div className="dex-grid">{dexResults.map(pokemon=>{const stats=getStats(pokemon.name);return <article className="dex-card" key={pokemon.name}><span className="dex-number">{pokemon.dexNumber?'#'+String(pokemon.dexNumber).padStart(3,'0'):'M-D / REF.'} · {pokemon.form}</span><div className="dex-art">{pokemon.dexNumber>0?<img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.dexNumber}.png`} alt={pokemon.name} loading="lazy" onError={e=>{const img=e.currentTarget;if(!img.dataset.fallback){img.dataset.fallback='1';img.src=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.dexNumber}.png`}else{img.style.display='none'}}}/>:<CircleDot size={34}/>}</div><h4>{pokemon.name}</h4><div className="type-pills">{pokemon.types.length?pokemon.types.map(t=><span key={t}>{t}</span>):<span>TIPOS PENDIENTES</span>}</div><div className="dex-abilities">{Object.values(pokemon.abilities||{}).slice(0,3).map(ability=><span key={ability}>{ability}</span>)}</div>{stats&&<div className="dex-stats"><span>HP <b>{stats.hp}</b></span><span>ATQ <b>{stats.atk}</b></span><span>DEF <b>{stats.def}</b></span><span>SPA <b>{stats.spa}</b></span><span>SPD <b>{stats.spd}</b></span><span>VEL <b>{stats.spe}</b></span></div>}<button onClick={()=>addPokemon(pokemon.name)}>AÑADIR AL EQUIPO <Plus size={13}/></button></article>})}</div>
          {dexResults.length===0&&<div className="empty-state"><Search size={25}/><h3>SIN RESULTADOS</h3><p>No encontramos coincidencias.</p></div>}
          <p className="data-note">Base comunitaria Pokémon Champions Data v1.1.0 (16/04/2026), más una lista manual parcial M-D. Atribución: otterlyclueless/pokemon-champions-data, licencia CC BY 4.0. Hay formas, estadísticas y cambios posteriores pendientes de actualización.</p>
        </div>}

        {section==='calculator'&&<div className="calculator-panel">
          <div className="calc-intro"><span className="muted-label">BATTLE LAB / TYPE MATCHUP</span><h3>CALCULADORA <em>DE EFECTIVIDAD</em></h3><p>Configura atacante y objetivo: nivel, estadísticas, IV, EV y PS actuales. Obtén un rango orientativo de daño y los PS que quedarían.</p></div>
          {dataStatus==='loading'&&<p className="notice">Cargando movimientos y datos de combate…</p>}
          {dataStatus==='error'&&<div className="validation-warning">No se pudo cargar la base de datos. Comprueba la conexión e inténtalo más tarde.</div>}
          <div className="calc-grid">
            <label>ATACANTE<select value={calcAttacker} onChange={e=>{setCalcAttacker(e.target.value);const moves=getLearnedMoves(e.target.value).filter(n=>data?.moves.some(m=>m.name===n));if(moves.length)setCalcMove(moves[0])}}>{allPokemon.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
            <label>OBJETIVO<select value={calcDefender} onChange={e=>setCalcDefender(e.target.value)}>{allPokemon.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
            <label className="calc-move">MOVIMIENTO<select value={calcMove} onChange={e=>setCalcMove(e.target.value)}>{attackerMoves.length?attackerMoves.map(n=><option key={n}>{n}</option>):<option value="">Sin movimientos cargados para esta especie</option>}</select></label>
          </div>
          {selectedMove?.name.toLowerCase().includes('hidden power')&&<div className="calc-config"><label>TIPO DE PODER OCULTO<select value={hiddenPowerType} onChange={e=>setHiddenPowerType(e.target.value)}>{types.map(t=><option key={t}>{t}</option>)}</select></label></div>}
          <div className="calc-config">
            <div className="calc-config-heading"><span className="muted-label">01 / ESTADÍSTICAS Y NIVEL</span><b>CONFIGURACIÓN DEL COMBATE</b></div>
            <div className="calc-config-grid">
              <label>NIVEL<input type="number" min="1" max="100" value={calcLevel} onChange={e=>setCalcLevel(Math.max(1,Math.min(100,Number(e.target.value)||1)))}/></label>
              <label>ATAQUE / AT. ESP.<input type="number" min="1" value={calcAttackStat} onChange={e=>setCalcAttackStat(Math.max(1,Number(e.target.value)||1))}/></label>
              <label>DEFENSA / DEF. ESP.<input type="number" min="1" value={calcDefenseStat} onChange={e=>setCalcDefenseStat(Math.max(1,Number(e.target.value)||1))}/></label>
              <label>IV ATACANTE<input type="number" min="0" max="31" value={calcAttackIV} onChange={e=>setCalcAttackIV(Math.max(0,Math.min(31,Number(e.target.value)||0)))}/></label>
              <label>EV ATACANTE<input type="number" min="0" max="252" step="4" value={calcAttackEV} onChange={e=>setCalcAttackEV(Math.max(0,Math.min(252,Number(e.target.value)||0)))}/></label>
              <label>NIVEL DEL OBJETIVO<input type="number" min="1" max="100" value={calcDefenderLevel} onChange={e=>setCalcDefenderLevel(Math.max(1,Math.min(100,Number(e.target.value)||1)))}/></label>
              <label>IV PS DEL OBJETIVO<input type="number" min="0" max="31" value={calcDefenderHpIV} onChange={e=>setCalcDefenderHpIV(Math.max(0,Math.min(31,Number(e.target.value)||0)))}/></label>
              <label>EV PS DEL OBJETIVO<input type="number" min="0" max="252" step="4" value={calcDefenderHpEV} onChange={e=>setCalcDefenderHpEV(Math.max(0,Math.min(252,Number(e.target.value)||0)))}/></label>
              <label>IV DEFENSA DEL OBJETIVO<input type="number" min="0" max="31" value={calcDefenseIV} onChange={e=>setCalcDefenseIV(Math.max(0,Math.min(31,Number(e.target.value)||0)))}/></label>
              <label>EV DEFENSA DEL OBJETIVO<input type="number" min="0" max="252" step="4" value={calcDefenderDefenseEV} onChange={e=>setCalcDefenderDefenseEV(Math.max(0,Math.min(252,Number(e.target.value)||0)))}/></label>
              <label>PS ACTUALES DEL OBJETIVO · %<input type="number" min="1" max="100" value={calcHpPercent} onChange={e=>setCalcHpPercent(Math.max(1,Math.min(100,Number(e.target.value)||1)))}/></label>
            </div>
          </div>
          <div className="calc-config">
            <div className="calc-config-heading"><span className="muted-label">02 / CONDICIONES</span><b>CAMPO Y ESTADO</b></div>
            <div className="calc-config-grid">
              <label>OBJETO DEL ATACANTE<select value={calcItemBoost} onChange={e=>setCalcItemBoost(Number(e.target.value))}><option value="1">Sin modificador</option><option value="1.1">Aumento ×1.1</option><option value="1.2">Aumento ×1.2</option><option value="1.3">Aumento ×1.3</option><option value="1.5">Aumento ×1.5</option></select></label>
              <label>CLIMA<select value={calcWeather} onChange={e=>setCalcWeather(e.target.value)}><option value="none">Sin clima</option><option value="sun">Sol intenso</option><option value="rain">Lluvia</option></select></label>
              <label>TERRENO<select value={calcTerrain} onChange={e=>setCalcTerrain(e.target.value)}><option value="none">Sin terreno</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
              <label>ESTADO DEL ATACANTE<select value={calcStatus} onChange={e=>setCalcStatus(e.target.value)}><option value="none">Sin estado</option><option value="burn">Quemado</option><option value="paralysis">Parálisis</option><option value="poison">Envenenado</option><option value="sleep">Dormido</option><option value="freeze">Congelado</option></select></label>
              <label className="calc-check"><input type="checkbox" checked={calcBurn} onChange={e=>setCalcBurn(e.target.checked)}/> Aplicar penalización de quemadura a movimientos físicos</label>
            </div>
          </div>
          <div className="calc-result">
            <div className="calc-versus"><span>{calcAttacker}</span><b>VS</b><span>{calcDefender}</span></div>
            <div className="calc-result-grid"><div><small>TIPO DEL MOVIMIENTO</small><strong>{effectiveMoveType}</strong></div><div><small>POTENCIA BASE</small><strong>{selectedMove?.power||'—'}</strong></div><div><small>EFECTIVIDAD</small><strong className={calcEffect>=2?'super-effective':calcEffect===0?'immune':'normal-effective'}>{selectedMove?.category==='Status'?'NO APLICA':calcEffect===0?'SIN EFECTO':calcEffect+'×'}</strong></div><div><small>STAB</small><strong>{calcStab?'SÍ · 1.5×':'NO'}</strong></div></div>
            <div className="calc-estimate"><div><small>DAÑO ESTIMADO · RANGO</small><b>{damageMin}–{damageMax}</b><span>PS de daño · {defenderMaxHP} PS máximos</span></div><div><small>PS RESTANTES ESTIMADOS</small><b>{remainingHP} / {defenderMaxHP}</b><span>{estimatedRemaining}% de vida tras el golpe</span></div></div><div className="calc-hp-meter"><div><span>PS ACTUALES ANTES DEL GOLPE</span><b>{currentTargetHP} / {defenderMaxHP}</b></div><div className="calc-hp-track"><i style={{width:calcHpPercent+'%'}}/></div></div>
            <div className="type-index"><span>MODIFICADORES APLICADOS</span><b>{(weatherBoost*terrainBoost*calcItemBoost*burnPenalty).toFixed(2)}×</b><small>Tipo · STAB · clima · terreno · objeto y quemadura. El estado se muestra como contexto; no todos alteran el daño.</small></div>
          </div>
          {selectedMove&&<p className="notice">{selectedMove.category} · Precisión {selectedMove.accuracy===null?'—':selectedMove.accuracy+'%'} · PP {selectedMove.pp}. {selectedMove.description||''}</p>}
          <p className="calc-disclaimer">Importante: los IV/EV y la fórmula de estadísticas siguen el modelo clásico de Pokémon como referencia de simulación. No deben interpretarse como mecánicas confirmadas de Pokémon Champions. El daño es una estimación simplificada; no contempla todos los modificadores específicos del juego.</p>
          <div className="type-chart-mini"><h3>TABLA DE TIPOS</h3><p>Efectividad de cada tipo de ataque contra los tipos del objetivo seleccionado.</p><div className="type-grid">{types.map(t=><div key={t}><b>{t}</b><span>{effectiveness(t,defender?.types||[])+'×'}</span></div>)}</div></div>
        </div>}

        {section==='regulations'&&<div className="regulation-panel">
          <div className="regulation-hero"><span className="muted-label">RANKED BATTLES / CURRENT SET</span><h3>REGULATION <em>M-D</em></h3><p>Reglamento vigente desde el 2 de diciembre de 2026 hasta el 3 de marzo de 2027.</p><div className="regulation-live"><i/> REGLAMENTO ACTIVO</div></div>
          <div className="regulation-facts"><div><small>INICIO</small><b>02 DIC 2026</b></div><div><small>FINAL</small><b>03 MAR 2027</b></div><div><small>TIEMPO TOTAL</small><b>20 MIN</b></div><div><small>TIEMPO POR JUGADOR</small><b>7 MIN</b></div><div><small>POR TURNO</small><b>45 SEG</b></div><div><small>VISTA PREVIA</small><b>90 SEG</b></div></div>
          <div className="regulation-details"><h3>CAMBIOS DESTACADOS</h3><p>Se incorporan 24 Pokémon nuevos respecto al conjunto anterior, con nuevas megaevoluciones permitidas, entre ellas:</p><div className="mega-list"><span>Mega Latias</span><span>Mega Latios</span><span>Mega Heatran</span><span>Mega Tatsugiri</span></div><p>Greninja con la habilidad Fuerte Afecto (Battle Bond) está permitido y no puede cambiar esa habilidad mediante entrenamiento. Solo se permite una megaevolución por combate. No se permiten objetos equipados repetidos.</p><p>Los Pokémon elegibles de reglamentos anteriores continúan permitidos. La lista completa y los objetos elegibles deben comprobarse dentro del juego; no se presenta aquí como lista legal exhaustiva.</p></div>
          <div className="data-source-box"><b>FUENTE OFICIAL</b><a href="https://champions-news.pokemon-home.com/en/page/878.html" target="_blank" rel="noreferrer">Pokémon Champions News · Regulation Set M-D ↗</a><small>La temporada M-9 termina el 6 de enero de 2027; el reglamento M-D continúa hasta el 3 de marzo de 2027.</small></div>
        </div>}
      </section>}
    </main>

    {editing!==null&&currentSlot&&<div className="modal-backdrop" onClick={()=>setEditing(null)}><section className="pokemon-editor" onClick={e=>e.stopPropagation()}>
      <div className="editor-heading"><div><span className="muted-label">TEAM SLOT 0{editing+1}</span><h3>{currentSlot.species||'Añadir Pokémon'}</h3></div><button onClick={()=>setEditing(null)} aria-label="Cerrar"><X/></button></div>
      <label>ESPECIE<input list="champions-roster" value={currentSlot.species} onChange={e=>updateSlot(editing,{species:e.target.value,ability:'',moves:['','','','']})} placeholder="Escribe el nombre del Pokémon"/><datalist id="champions-roster">{allPokemon.map(p=><option key={p.name} value={p.name}/>)}</datalist></label>
      <label>APODO<input value={currentSlot.nickname} onChange={e=>updateSlot(editing,{nickname:e.target.value})} placeholder="Opcional"/></label>
      <div className="editor-two"><label>OBJETO<input list="item-list" value={currentSlot.item} onChange={e=>updateSlot(editing,{item:e.target.value})} placeholder="Objeto equipado"/><datalist id="item-list">{(data?.items||[]).map(x=><option key={x.name} value={x.name}/>)}</datalist></label><label>HABILIDAD<input list="ability-list" value={currentSlot.ability} onChange={e=>updateSlot(editing,{ability:e.target.value})} placeholder="Habilidad"/><datalist id="ability-list">{currentAbilities.map(x=><option key={x} value={x}/>)}</datalist></label></div>
      <label>ALINEACIÓN<input value={currentSlot.alignment} onChange={e=>updateSlot(editing,{alignment:e.target.value})} placeholder="Alineación (verifica sus efectos en el juego)"/></label>
      <div className="moves-editor"><span className="muted-label">MOVIMIENTOS · SUGERENCIAS DEL APRENDIZAJE</span>{currentSlot.moves.map((move,j)=><input list={'moves-'+editing} key={j} value={move} onChange={e=>updateSlot(editing,{moves:currentSlot.moves.map((m,k)=>k===j?e.target.value:m)})} placeholder={'Movimiento '+(j+1)}/>)}<datalist id={'moves-'+editing}>{currentMoves.map(x=><option key={x} value={x}/>)}</datalist></div>
      <div className="sp-editor"><div className="analysis-heading"><div><span className="muted-label">TRAINING / CHAMPIONS</span><h3>PUNTOS DE ESTADÍSTICAS</h3></div><b>{statKeys.reduce((n,k)=>n+(currentSlot.sp?.[k]||0),0)} / 66</b></div><div className="sp-input-grid">{statKeys.map(k=><label key={k}>{statLabels[k]}<input type="number" min="0" max="32" value={currentSlot.sp?.[k]||0} onChange={e=>{const otherTotal=statKeys.filter(key=>key!==k).reduce((sum,key)=>sum+(currentSlot.sp?.[key]||0),0);const next={...currentSlot.sp,[k]:Math.max(0,Math.min(32,66-otherTotal,Number(e.target.value)||0))};updateSlot(editing,{sp:next})}}/></label>)}</div><p>Máximo 66 puntos en total y 32 por atributo. La distribución no se fuerza automáticamente para que puedas probarla.</p></div>
      <div className="editor-actions"><button className="primary-btn" onClick={()=>setEditing(null)}>LISTO</button><button className="outline-btn" onClick={()=>{updateSlot(editing,emptySlot());setEditing(null)}}>QUITAR POKÉMON</button></div>
    </section></div>}

    <footer><span className="footer-brand">NEXUS<span> / </span>CHAMPIONS COMPANION</span><span>UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH THE POKÉMON COMPANY</span><span>BUILD 0.5.0 <Cpu size={13}/></span></footer>
  </div>
}
export default App
