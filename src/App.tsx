import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, CircleDot, Compass, Cpu, Layers3, Menu, Plus, Search, Shield, Swords, Target, Trash2, Download, Save, X, Zap } from 'lucide-react'
import './style.css'

type Section = 'overview' | 'builder' | 'pokedex' | 'calculator' | 'regulations'
type Slot = { species: string; nickname: string; item: string; ability: string; nature: string; moves: string[] }
type Team = { id: number; name: string; format: 'Singles' | 'Doubles'; slots: Slot[] }
const emptySlot = (): Slot => ({ species: '', nickname: '', item: '', ability: '', nature: '', moves: ['', '', '', ''] })
const rosterAdditionsMD = ['Grumpig','Flygon','Zangoose','Seviper','Kecleon','Regirock','Regice','Registeel','Latias','Mega Latias','Latios','Mega Latios','Porygon-Z','Heatran','Mega Heatran','Regigigas','Cryogonal','Cobalion','Terrakion','Virizion','Greninja (Battle Bond)','Regieleki','Regidrago','Grafaiai','Flamigo','Dondozo','Tatsugiri','Mega Tatsugiri']
const itemSuggestions = ['Choice Band','Choice Specs','Assault Vest','Weakness Policy','Toxic Orb','Flame Orb','Adrenaline Orb','Mirror Herb','Leftovers','Sitrus Berry','Focus Sash','Life Orb','Rocky Helmet','Air Balloon','Red Card','Eject Button','Normal Gem','Terrain Extender','Electric Seed','Psychic Seed','Misty Seed','Grassy Seed']
const nav: { id: Section; label: string; icon: typeof Compass }[] = [
  { id: 'overview', label: 'Inicio', icon: Compass }, { id: 'builder', label: 'Team Builder', icon: Layers3 },
  { id: 'pokedex', label: 'Pokédex', icon: CircleDot }, { id: 'calculator', label: 'Calculadora', icon: Activity },
  { id: 'regulations', label: 'Regulaciones', icon: Shield },
]
function App() {
  const [section, setSection] = useState<Section>('overview')
  const [format, setFormat] = useState<'Singles' | 'Doubles'>('Singles')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [teamName, setTeamName] = useState('Mi equipo M-D')
  const [slots, setSlots] = useState<Slot[]>(Array.from({ length: 6 }, emptySlot))
  const [editing, setEditing] = useState<number | null>(null)
  const [savedTeams, setSavedTeams] = useState<Team[]>([])
  const [notice, setNotice] = useState('')
  const [dexQuery, setDexQuery] = useState('')
  const dexResults = rosterAdditionsMD.filter(name => name.toLowerCase().includes(dexQuery.trim().toLowerCase()))
  useEffect(() => { try { setSavedTeams(JSON.parse(localStorage.getItem('nexus-teams') || '[]')) } catch { setSavedTeams([]) } }, [])
  const filled = slots.filter(s => s.species.trim())
  const completeSlots = filled.filter(s => s.item.trim() && s.ability.trim() && s.nature.trim() && s.moves.some(move => move.trim())).length
  const readiness = filled.length ? Math.round((completeSlots / filled.length) * 100) : 0
  const duplicateSpecies = useMemo(() => filled.filter((s, i) => filled.findIndex(x => x.species.trim().toLowerCase() === s.species.trim().toLowerCase()) !== i).map(s => s.species), [slots])
  const duplicateItems = useMemo(() => filled.filter(s => s.item && filled.filter(x => x.item.toLowerCase() === s.item.toLowerCase()).length > 1).map(s => s.item), [slots])
  const updateSlot = (index: number, patch: Partial<Slot>) => setSlots(old => old.map((s, i) => i === index ? { ...s, ...patch } : s))
  const saveTeam = () => {
    if (!filled.length) { setNotice('Añade al menos un Pokémon antes de guardar.'); return }
    const team: Team = { id: Date.now(), name: teamName.trim() || 'Equipo sin nombre', format, slots }
    const next = [team, ...savedTeams.filter(t => t.name !== team.name)]
    setSavedTeams(next); localStorage.setItem('nexus-teams', JSON.stringify(next)); setNotice('Equipo guardado en este dispositivo.')
  }
  const loadTeam = (team: Team) => { setTeamName(team.name); setFormat(team.format); setSlots(team.slots); setNotice('Equipo cargado.') }
  const deleteTeam = (id: number) => { const next = savedTeams.filter(t => t.id !== id); setSavedTeams(next); localStorage.setItem('nexus-teams', JSON.stringify(next)); setNotice('Equipo eliminado.') }
  const importTeam = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as Partial<Team> & { slots?: Partial<Slot>[]; name?: string; format?: string }
      if (!Array.isArray(parsed.slots) || parsed.slots.length > 6) throw new Error('El archivo debe contener hasta seis espacios de equipo.')
      const importedSlots = Array.from({ length: 6 }, (_, i) => {
        const slot = parsed.slots?.[i] || {}
        return {
          species: typeof slot.species === 'string' ? slot.species.slice(0, 60) : '',
          nickname: typeof slot.nickname === 'string' ? slot.nickname.slice(0, 60) : '',
          item: typeof slot.item === 'string' ? slot.item.slice(0, 60) : '',
          ability: typeof slot.ability === 'string' ? slot.ability.slice(0, 60) : '',
          nature: typeof slot.nature === 'string' ? slot.nature.slice(0, 30) : '',
          moves: Array.from({ length: 4 }, (_, j) => typeof slot.moves?.[j] === 'string' ? slot.moves[j]!.slice(0, 60) : '')
        }
      })
      setSlots(importedSlots)
      setTeamName(typeof parsed.name === 'string' ? parsed.name.slice(0, 60) : 'Equipo importado')
      setFormat(parsed.format === 'Doubles' ? 'Doubles' : 'Singles')
      setSection('builder')
      setNotice('Equipo importado. Revísalo antes de usarlo: no se valida la legalidad competitiva.')
    } catch (error) {
      setNotice(error instanceof Error ? 'No se pudo importar: ' + error.message : 'El archivo JSON no es válido.')
    }
  }
  const exportTeam = () => {
    const payload = JSON.stringify({ app: 'NEXUS Champions Companion', regulation: 'M-D', name: teamName, format, slots }, null, 2)
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'nexus-team.json'; a.click(); URL.revokeObjectURL(url); setNotice('Exportación JSON preparada.')
  }
  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar">
      <button className="brand" onClick={() => setSection('overview')} aria-label="Ir al inicio"><span className="brand-mark"><span /></span><span><b>NEXUS</b><small>CHAMPIONS COMPANION</small></span></button>
      <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menú"><Menu size={21}/></button>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>{nav.map(item => <button key={item.id} className={section === item.id ? 'nav-link active' : 'nav-link'} onClick={() => { setSection(item.id); setMobileMenu(false) }}><item.icon size={16}/>{item.label}</button>)}</nav>
      <div className="top-status"><span className="status-dot"/> SISTEMA EN LÍNEA <span className="avatar">N</span></div>
    </header>
    <main>
      <section className="hero"><div className="hero-grid"/>
        <div className="hero-copy"><div className="eyebrow"><span/> COMPETITIVE INTELLIGENCE PLATFORM <span className="eyebrow-line"/></div>
          <p className="hero-kicker">TU SIGUIENTE VICTORIA COMIENZA AQUÍ</p><h1>BUILD YOUR<br/><em>LEGACY.</em></h1>
          <p className="hero-description">Diseña equipos. Analiza enfrentamientos. Prepárate para cada regulación de Pokémon Champions.</p>
          <div className="hero-actions"><button className="primary-btn" onClick={() => setSection('builder')}>CREAR EQUIPO <ArrowUpRight size={17}/></button><button className="text-btn" onClick={() => setSection('pokedex')}>EXPLORAR POKÉDEX <span>↗</span></button></div>
          <div className="hero-meta"><span><i/> SINGLES & DOUBLES</span><span>01 / COMPETITIVE HUB</span></div>
        </div>
        <div className="hero-art" aria-label="Ilustración abstracta de energía de batalla"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="core"><div className="core-inner"><Zap size={62}/></div></div><div className="art-label label-top">NEXUS CORE <b>01</b></div><div className="art-label label-bottom">BATTLE SYSTEM <b>ONLINE</b></div><div className="floating-card"><span className="tiny-dot"/> TEAM ANALYSIS <strong>READY</strong></div></div>
        <div className="hero-index">N / 001</div>
      </section>
      <section className="format-strip"><div><span className="section-index">01</span><span className="strip-title">ELIGE TU CAMPO DE BATALLA</span></div><div className="format-switch"><button className={format === 'Singles' ? 'selected' : ''} onClick={() => setFormat('Singles')}><Swords size={15}/> SINGLES</button><button className={format === 'Doubles' ? 'selected' : ''} onClick={() => setFormat('Doubles')}><Target size={15}/> DOUBLES</button></div><span className="format-note">FORMATO ACTIVO <b>{format.toUpperCase()}</b></span></section>
      {section === 'overview' && <section className="modules"><div className="section-heading"><div><p className="eyebrow">CONTROL CENTER / 2026</p><h2>Todo lo que necesitas.<br/><em>En un solo lugar.</em></h2></div><p className="heading-note">Una suite competitiva diseñada para evolucionar con cada regulación.</p></div>
        <div className="module-grid"><button className="module-card featured" onClick={() => setSection('builder')}><span className="card-number">01 / BUILD</span><Layers3 size={25}/><h3>TEAM<br/>BUILDER</h3><p>Construye y organiza tus equipos para {format.toLowerCase()}.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card" onClick={() => setSection('pokedex')}><span className="card-number">02 / DISCOVER</span><CircleDot size={25}/><h3>CHAMPIONS<br/>DEX</h3><p>Explora únicamente el catálogo verificado del juego.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card" onClick={() => setSection('calculator')}><span className="card-number">03 / ANALYZE</span><Activity size={25}/><h3>DAÑO &<br/>MATCHUPS</h3><p>Prepara tus enfrentamientos y estudia coberturas.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card" onClick={() => setSection('regulations')}><span className="card-number">04 / CURRENT RULES</span><Shield size={25}/><h3>REGULATION<br/>CENTER</h3><p>Consulta reglas, restricciones e historial.</p><span className="card-arrow"><ArrowUpRight/></span></button></div>
      </section>}
      {section !== 'overview' && <section className="workspace">
        <div className="workspace-top"><div><p className="eyebrow">NEXUS / MODULE</p><h2>{nav.find(n => n.id === section)?.label}<em>.</em></h2></div><span className="prototype-tag">{section === 'builder' ? 'TEAM BUILDER / BETA' : 'MÓDULO EN CONSTRUCCIÓN'}</span></div>
        {section === 'builder' && <div className="builder-panel">
          <div className="builder-toolbar"><div><span className="muted-label">FORMATO</span><strong>{format}</strong></div><div><span className="muted-label">POKÉMON AÑADIDOS</span><strong>{filled.length} / 6</strong></div><div><span className="muted-label">FICHAS CON DATOS BÁSICOS</span><strong>{completeSlots} / {filled.length}</strong></div><div className="team-name-field"><span className="muted-label">NOMBRE DEL EQUIPO</span><input value={teamName} onChange={e => setTeamName(e.target.value)} aria-label="Nombre del equipo"/></div><button className="outline-btn" onClick={() => setFormat(format === 'Singles' ? 'Doubles' : 'Singles')}>CAMBIAR FORMATO</button></div>
          <div className="team-readiness"><div className="readiness-copy"><span className="muted-label">PREPARACIÓN DE DATOS</span><strong>{readiness}%</strong></div><div className="readiness-track"><span style={{ width: `${readiness}%` }} /></div><p>Una ficha cuenta como completa si tiene objeto, habilidad, naturaleza y al menos un movimiento. Esto no verifica legalidad ni rendimiento competitivo.</p></div>
          <div className="team-slots">{slots.map((slot,i)=><button className={slot.species ? 'team-slot occupied' : 'team-slot'} key={i} onClick={() => setEditing(i)}><span>0{i+1}</span>{slot.species ? <><b className="slot-species">{slot.nickname || slot.species}</b><small>{slot.item || 'Sin objeto asignado'}</small><em>EDITAR</em></> : <><Plus size={24}/><b>AÑADIR POKÉMON</b></>}</button>)}</div>
          <div className="builder-actions"><button className="primary-btn" onClick={saveTeam}><Save size={16}/> GUARDAR EQUIPO</button><button className="outline-btn" onClick={exportTeam}><Download size={15}/> EXPORTAR JSON</button><label className="outline-btn import-team-btn"><Download size={15}/> IMPORTAR JSON<input type="file" accept="application/json,.json" onChange={e => { const file=e.target.files?.[0]; if(file) void importTeam(file); e.currentTarget.value='' }} /></label><button className="outline-btn" onClick={() => { setSlots(Array.from({length:6},emptySlot)); setNotice('Equipo nuevo listo.'); }}>LIMPIAR EQUIPO</button></div>
          {(duplicateSpecies.length > 0 || duplicateItems.length > 0) && <div className="validation-warning">Revisa las reglas: {duplicateSpecies.length > 0 && 'hay especies repetidas. '}{duplicateItems.length > 0 && 'hay objetos repetidos.'} hay posibles conflictos de cláusulas; confirma las reglas de la regulación antes de competir.</div>}
          {notice && <p className="notice">{notice}</p>}
          <p className="notice">Catálogo inicial: incorporaciones identificadas para M-D. Puedes escribir otras especies manualmente; la legalidad completa todavía no está verificada. Los equipos se guardan localmente en este dispositivo.</p>
          <div className="saved-teams"><h3>EQUIPOS GUARDADOS <span>{savedTeams.length}</span></h3>{savedTeams.length === 0 ? <p>Aún no tienes equipos guardados.</p> : savedTeams.map(t=><div className="saved-team" key={t.id}><button onClick={() => loadTeam(t)}><b>{t.name}</b><small>{t.format} · {t.slots.filter(s=>s.species).length} Pokémon</small></button><button className="delete-team" onClick={() => deleteTeam(t.id)} aria-label={'Eliminar '+t.name}><Trash2 size={16}/></button></div>)}</div>
        </div>}
        {section === 'pokedex' && <div className="dex-panel">
          <div className="dex-intro"><div><span className="muted-label">CATÁLOGO DE REFERENCIA / M-D</span><h3>CHAMPIONS <em>DEX</em></h3><p>Busca entre las incorporaciones identificadas para esta regulación. Esta lista es parcial y no confirma por sí sola la legalidad en combate.</p></div><div className="dex-count"><b>{dexResults.length}</b><span>RESULTADOS</span></div></div>
          <div className="dex-search"><Search size={17}/><input value={dexQuery} onChange={e => setDexQuery(e.target.value)} placeholder="Buscar Pokémon o forma..." aria-label="Buscar Pokémon"/>{dexQuery && <button onClick={() => setDexQuery('')} aria-label="Limpiar búsqueda"><X size={15}/></button>}</div>
          <div className="dex-grid">{dexResults.map((name,i)=><article className="dex-card" key={name}><span className="dex-number">REF. {String(i+1).padStart(2,'0')}</span><div className="dex-orb"><CircleDot size={25}/></div><h4>{name}</h4><span className="dex-status">INCORPORACIÓN IDENTIFICADA</span><button onClick={() => { setSlots(old => { const index=old.findIndex(s => !s.species); if(index < 0) { setNotice('Tu equipo ya tiene seis Pokémon.'); return old } return old.map((s,j)=>j===index?{...s,species:name}:s) }); setSection('builder'); setNotice('Pokémon añadido al primer espacio disponible.'); }}>AÑADIR AL EQUIPO <Plus size={13}/></button></article>)}</div>
          {dexResults.length === 0 && <div className="empty-state"><Search size={25}/><h3>SIN RESULTADOS</h3><p>No encontramos coincidencias en esta lista de referencia.</p></div>}
          <p className="data-note">Fuente de trabajo: lista parcial de incorporaciones M-D identificadas en fuentes secundarias. Pendiente de contraste oficial completo.</p>
        </div>}
        {section === 'calculator' && <div className="empty-state"><Activity size={30}/><h3>ANÁLISIS DE COMBATE</h3><p>La calculadora se implementará con estadísticas, habilidades, movimientos y reglas verificadas del juego.</p></div>}
        {section === 'regulations' && <div className="empty-state"><Shield size={30}/><h3>REGULATION M-D</h3><p>Temporada M-9: del 2 de diciembre de 2026 al 6 de enero de 2027. La regulación M-D figura activa desde el 2 de diciembre.</p><p className="data-note">La información del roster y los detalles competitivos se mostrarán con su fuente y fecha de verificación.</p></div>}
      </section>}
    </main>
    {editing !== null && <div className="modal-backdrop" onClick={() => setEditing(null)}><section className="pokemon-editor" onClick={e => e.stopPropagation()}><div className="editor-heading"><div><span className="muted-label">TEAM SLOT 0{editing+1}</span><h3>{slots[editing].species || 'Añadir Pokémon'}</h3></div><button onClick={() => setEditing(null)} aria-label="Cerrar"><X/></button></div>
      <label>ESPECIE<input list="champions-roster" value={slots[editing].species} onChange={e => updateSlot(editing,{species:e.target.value})} placeholder="Escribe el nombre del Pokémon"/><datalist id="champions-roster">{rosterAdditionsMD.map(p=><option key={p} value={p}/>)}</datalist></label>
      <label>APODO<input value={slots[editing].nickname} onChange={e => updateSlot(editing,{nickname:e.target.value})} placeholder="Opcional"/></label>
      <div className="editor-two"><label>OBJETO<input list="item-list" value={slots[editing].item} onChange={e => updateSlot(editing,{item:e.target.value})} placeholder="Objeto equipado"/><datalist id="item-list">{itemSuggestions.map(x=><option key={x} value={x}/>)}</datalist></label><label>HABILIDAD<input value={slots[editing].ability} onChange={e => updateSlot(editing,{ability:e.target.value})} placeholder="Habilidad"/></label></div>
      <label>NATURALEZA<input value={slots[editing].nature} onChange={e => updateSlot(editing,{nature:e.target.value})} placeholder="Naturaleza"/></label>
      <div className="moves-editor"><span className="muted-label">MOVIMIENTOS</span>{slots[editing].moves.map((move,j)=><input key={j} value={move} onChange={e => updateSlot(editing,{moves:slots[editing].moves.map((m,k)=>k===j?e.target.value:m)})} placeholder={'Movimiento '+(j+1)}/>)}</div>
      <div className="editor-actions"><button className="primary-btn" onClick={() => setEditing(null)}>LISTO</button><button className="outline-btn" onClick={() => { updateSlot(editing,emptySlot()); setEditing(null) }}>QUITAR POKÉMON</button></div>
    </section></div>}
    <footer><span className="footer-brand">NEXUS<span> / </span>CHAMPIONS COMPANION</span><span>UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH THE POKÉMON COMPANY</span><span>BUILD 0.3.0 <Cpu size={13}/></span></footer>
  </div>
}
export default App
