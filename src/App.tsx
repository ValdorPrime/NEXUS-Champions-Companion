import { useState } from 'react'
import { Activity, ArrowUpRight, ChevronDown, CircleDot, Compass, Cpu, Layers3, Menu, Plus, Search, Shield, Swords, Target, Zap } from 'lucide-react'
import './style.css'

type Section = 'overview' | 'builder' | 'pokedex' | 'calculator' | 'regulations'
const nav: { id: Section; label: string; icon: typeof Compass }[] = [
  { id: 'overview', label: 'Inicio', icon: Compass },
  { id: 'builder', label: 'Team Builder', icon: Layers3 },
  { id: 'pokedex', label: 'Pokédex', icon: CircleDot },
  { id: 'calculator', label: 'Calculadora', icon: Activity },
  { id: 'regulations', label: 'Regulaciones', icon: Shield },
]

function App() {
  const [section, setSection] = useState<Section>('overview')
  const [format, setFormat] = useState<'Singles' | 'Doubles'>('Singles')
  const [mobileMenu, setMobileMenu] = useState(false)

  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar">
      <button className="brand" onClick={() => setSection('overview')} aria-label="Ir al inicio">
        <span className="brand-mark"><span /></span>
        <span><b>NEXUS</b><small>CHAMPIONS COMPANION</small></span>
      </button>
      <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menú"><Menu size={21}/></button>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        {nav.map(item => <button key={item.id} className={section === item.id ? 'nav-link active' : 'nav-link'} onClick={() => { setSection(item.id); setMobileMenu(false) }}><item.icon size={16}/>{item.label}</button>)}
      </nav>
      <div className="top-status"><span className="status-dot"/> SISTEMA EN LÍNEA <span className="avatar">N</span></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-grid"/>
        <div className="hero-copy">
          <div className="eyebrow"><span/> COMPETITIVE INTELLIGENCE PLATFORM <span className="eyebrow-line"/></div>
          <p className="hero-kicker">TU SIGUIENTE VICTORIA COMIENZA AQUÍ</p>
          <h1>BUILD YOUR<br/><em>LEGACY.</em></h1>
          <p className="hero-description">Diseña equipos. Analiza enfrentamientos. Prepárate para cada regulación de Pokémon Champions.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => setSection('builder')}>CREAR EQUIPO <ArrowUpRight size={17}/></button>
            <button className="text-btn" onClick={() => setSection('pokedex')}>EXPLORAR POKÉDEX <span>↗</span></button>
          </div>
          <div className="hero-meta"><span><i/> SINGLES & DOUBLES</span><span>01 / COMPETITIVE HUB</span></div>
        </div>
        <div className="hero-art" aria-label="Ilustración abstracta de energía de batalla">
          <div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="core"><div className="core-inner"><Zap size={62}/></div></div>
          <div className="art-label label-top">NEXUS CORE <b>01</b></div><div className="art-label label-bottom">BATTLE SYSTEM <b>ONLINE</b></div>
          <div className="floating-card"><span className="tiny-dot"/> TEAM ANALYSIS <strong>READY</strong></div>
        </div>
        <div className="hero-index">N / 001</div>
      </section>

      <section className="format-strip">
        <div><span className="section-index">01</span><span className="strip-title">ELIGE TU CAMPO DE BATALLA</span></div>
        <div className="format-switch"><button className={format === 'Singles' ? 'selected' : ''} onClick={() => setFormat('Singles')}><Swords size={15}/> SINGLES</button><button className={format === 'Doubles' ? 'selected' : ''} onClick={() => setFormat('Doubles')}><Target size={15}/> DOUBLES</button></div>
        <span className="format-note">FORMATO ACTIVO <b>{format.toUpperCase()}</b></span>
      </section>

      {section === 'overview' && <section className="modules">
        <div className="section-heading"><div><p className="eyebrow">CONTROL CENTER / 2026</p><h2>Todo lo que necesitas.<br/><em>En un solo lugar.</em></h2></div><p className="heading-note">Una suite competitiva diseñada para evolucionar con cada regulación.</p></div>
        <div className="module-grid">
          <button className="module-card featured" onClick={() => setSection('builder')}><span className="card-number">01 / BUILD</span><Layers3 size={25}/><h3>TEAM<br/>BUILDER</h3><p>Construye y organiza tus equipos para {format.toLowerCase()}.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card" onClick={() => setSection('pokedex')}><span className="card-number">02 / DISCOVER</span><CircleDot size={25}/><h3>CHAMPIONS<br/>DEX</h3><p>Explora únicamente el catálogo verificado del juego.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card" onClick={() => setSection('calculator')}><span className="card-number">03 / ANALYZE</span><Activity size={25}/><h3>DAÑO &<br/>MATCHUPS</h3><p>Prepara tus enfrentamientos y estudia coberturas.</p><span className="card-arrow"><ArrowUpRight/></span></button>
          <button className="module-card" onClick={() => setSection('regulations')}><span className="card-number">04 / CURRENT RULES</span><Shield size={25}/><h3>REGULATION<br/>CENTER</h3><p>Consulta reglas, restricciones e historial.</p><span className="card-arrow"><ArrowUpRight/></span></button>
        </div>
      </section>}

      {section !== 'overview' && <section className="workspace">
        <div className="workspace-top"><div><p className="eyebrow">NEXUS / MODULE</p><h2>{nav.find(n => n.id === section)?.label}<em>.</em></h2></div><span className="prototype-tag">MÓDULO EN CONSTRUCCIÓN</span></div>
        {section === 'builder' && <div className="builder-panel"><div className="builder-toolbar"><div><span className="muted-label">FORMATO</span><strong>{format}</strong></div><div><span className="muted-label">EQUIPO NUEVO</span><strong>Sin nombre</strong></div><button className="outline-btn" onClick={() => setFormat(format === 'Singles' ? 'Doubles' : 'Singles')}>CAMBIAR FORMATO <ChevronDown size={15}/></button></div><div className="team-slots">{Array.from({length:6},(_,i)=><button className="team-slot" key={i}><span>0{i+1}</span><Plus size={24}/><b>AÑADIR POKÉMON</b></button>)}</div><p className="notice">El catálogo y las reglas se conectarán después de verificar los datos oficiales de Pokémon Champions.</p></div>}
        {section === 'pokedex' && <div className="empty-state"><Search size={30}/><h3>CHAMPIONS DEX</h3><p>La Pokédex incluirá solo especies y formas verificadas como disponibles en Pokémon Champions.</p></div>}
        {section === 'calculator' && <div className="empty-state"><Activity size={30}/><h3>ANÁLISIS DE COMBATE</h3><p>La calculadora se implementará con estadísticas, habilidades, movimientos y reglas verificadas del juego.</p></div>}
        {section === 'regulations' && <div className="empty-state"><Shield size={30}/><h3>REGULATION CENTER</h3><p>Las regulaciones tendrán historial, fechas, fuentes y validación independiente para Singles y Doubles.</p></div>}
      </section>}
    </main>
    <footer><span className="footer-brand">NEXUS<span> / </span>CHAMPIONS COMPANION</span><span>UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH THE POKÉMON COMPANY</span><span>BUILD 0.1.0 <Cpu size={13}/></span></footer>
  </div>
}

export default App
