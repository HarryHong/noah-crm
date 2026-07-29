import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Page = 'dashboard' | 'leads' | 'customers' | 'inventory' | 'tasks'
type Stage = 'New' | 'Contacted' | 'Test Drive' | 'Negotiation' | 'Won' | 'Lost'

type Lead = {
  id: number
  name: string
  phone: string
  email: string
  vehicle: string
  source: string
  stage: Stage
  value: number
  lastContact: string
}

type Vehicle = {
  id: number
  year: number
  make: string
  model: string
  trim: string
  stock: string
  price: number
  mileage: number
  status: 'Available' | 'Pending' | 'Sold'
}

type Task = { id: number; title: string; contact: string; due: string; done: boolean }

const initialLeads: Lead[] = [
  { id: 1, name: 'Olivia Chen', phone: '(416) 555-0182', email: 'olivia@example.com', vehicle: '2024 Toyota RAV4', source: 'Website', stage: 'New', value: 42800, lastContact: 'Today' },
  { id: 2, name: 'Marcus Johnson', phone: '(647) 555-0129', email: 'marcus@example.com', vehicle: '2023 Honda Civic', source: 'Referral', stage: 'Contacted', value: 31900, lastContact: 'Today' },
  { id: 3, name: 'Sofia Patel', phone: '(905) 555-0164', email: 'sofia@example.com', vehicle: '2024 Mazda CX-5', source: 'AutoTrader', stage: 'Test Drive', value: 39750, lastContact: 'Yesterday' },
  { id: 4, name: 'Liam Wilson', phone: '(416) 555-0111', email: 'liam@example.com', vehicle: '2022 Ford F-150', source: 'Walk-in', stage: 'Negotiation', value: 48900, lastContact: 'Jul 25' },
  { id: 5, name: 'Emma Thompson', phone: '(647) 555-0198', email: 'emma@example.com', vehicle: '2024 Hyundai Tucson', source: 'Facebook', stage: 'Won', value: 38200, lastContact: 'Jul 23' },
]

const initialVehicles: Vehicle[] = [
  { id: 1, year: 2024, make: 'Toyota', model: 'RAV4', trim: 'XLE AWD', stock: 'N24081', price: 42800, mileage: 18, status: 'Available' },
  { id: 2, year: 2023, make: 'Honda', model: 'Civic', trim: 'Touring', stock: 'U23142', price: 31900, mileage: 12400, status: 'Available' },
  { id: 3, year: 2024, make: 'Mazda', model: 'CX-5', trim: 'GT', stock: 'N24094', price: 39750, mileage: 12, status: 'Pending' },
  { id: 4, year: 2022, make: 'Ford', model: 'F-150', trim: 'XLT SuperCrew', stock: 'U22067', price: 48900, mileage: 35800, status: 'Available' },
  { id: 5, year: 2024, make: 'Hyundai', model: 'Tucson', trim: 'Preferred', stock: 'N24110', price: 38200, mileage: 9, status: 'Sold' },
]

const initialTasks: Task[] = [
  { id: 1, title: 'Call after test drive', contact: 'Sofia Patel', due: 'Today, 10:30 AM', done: false },
  { id: 2, title: 'Send financing options', contact: 'Liam Wilson', due: 'Today, 1:00 PM', done: false },
  { id: 3, title: 'Confirm Saturday appointment', contact: 'Marcus Johnson', due: 'Today, 3:30 PM', done: false },
  { id: 4, title: 'Prepare delivery paperwork', contact: 'Emma Thompson', due: 'Tomorrow, 9:00 AM', done: false },
]

const nav: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'leads', label: 'Leads', icon: '◎' },
  { id: 'customers', label: 'Customers', icon: '♙' },
  { id: 'inventory', label: 'Inventory', icon: '◇' },
  { id: 'tasks', label: 'Tasks', icon: '✓' },
]

const money = (value: number) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(value)
const load = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || '') as T } catch { return fallback }
}

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [leads, setLeads] = useState<Lead[]>(() => load('noah-leads', initialLeads))
  const [vehicles] = useState<Vehicle[]>(() => load('noah-vehicles', initialVehicles))
  const [tasks, setTasks] = useState<Task[]>(() => load('noah-tasks', initialTasks))
  const [search, setSearch] = useState('')
  const [showNewLead, setShowNewLead] = useState(false)

  useEffect(() => localStorage.setItem('noah-leads', JSON.stringify(leads)), [leads])
  useEffect(() => localStorage.setItem('noah-tasks', JSON.stringify(tasks)), [tasks])

  const visibleLeads = useMemo(() => leads.filter((lead) => `${lead.name} ${lead.vehicle} ${lead.email}`.toLowerCase().includes(search.toLowerCase())), [leads, search])
  const pipeline = leads.filter((l) => !['Won', 'Lost'].includes(l.stage)).reduce((sum, l) => sum + l.value, 0)

  const addLead = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || '').trim()
    if (!name) return
    setLeads((current) => [{
      id: Date.now(), name, phone: String(data.get('phone') || ''), email: String(data.get('email') || ''),
      vehicle: String(data.get('vehicle') || 'Vehicle not selected'), source: String(data.get('source') || 'Other'),
      stage: 'New', value: Number(data.get('value')) || 0, lastContact: 'Just now',
    }, ...current])
    setShowNewLead(false)
    setPage('leads')
  }

  const changeStage = (id: number, stage: Stage) => setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, stage } : lead))

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">N</span><div><strong>Noah</strong><small>Auto CRM</small></div></div>
        <nav>{nav.map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}><span>{item.icon}</span>{item.label}{item.id === 'leads' && <em>{leads.filter((l) => l.stage === 'New').length}</em>}</button>)}</nav>
        <div className="sidebar-bottom"><div className="dealer"><div className="avatar">HH</div><div><strong>Harry Hong</strong><small>Sales Manager</small></div></div><button className="settings" aria-label="Settings">⚙</button></div>
      </aside>

      <main>
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">N</span><strong>Noah CRM</strong></div>
          <label className="search"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search leads, customers, vehicles…" /></label>
          <div className="top-actions"><button className="icon-button" aria-label="Notifications">♢<i /></button><button className="primary" onClick={() => setShowNewLead(true)}>＋ New lead</button></div>
        </header>

        <div className="content">
          {page === 'dashboard' && <>
            <div className="page-heading"><div><p>Monday, July 28</p><h1>Good morning, Harry</h1></div><button className="primary" onClick={() => setShowNewLead(true)}>＋ Add new lead</button></div>
            <section className="stats">
              <Stat label="Active leads" value={leads.filter((l) => !['Won', 'Lost'].includes(l.stage)).length.toString()} detail="↑ 12% from last month" tone="blue" icon="◎" />
              <Stat label="Pipeline value" value={money(pipeline)} detail="Across active opportunities" tone="violet" icon="$" />
              <Stat label="Appointments" value="8" detail="3 scheduled today" tone="orange" icon="□" />
              <Stat label="Cars sold this month" value={leads.filter((l) => l.stage === 'Won').length.toString()} detail="↑ On track for 18" tone="green" icon="◇" />
            </section>
            <div className="dashboard-grid">
              <section className="card pipeline-card"><CardHeader title="Sales pipeline" action="View all leads" onClick={() => setPage('leads')} /><div className="pipeline">
                {(['New', 'Contacted', 'Test Drive', 'Negotiation', 'Won'] as Stage[]).map((stage, i) => { const matching = leads.filter((l) => l.stage === stage); return <div className="pipeline-stage" key={stage}><div className={`stage-number s${i}`}>{matching.length}</div><strong>{stage}</strong><span>{money(matching.reduce((sum, l) => sum + l.value, 0))}</span></div> })}
              </div></section>
              <section className="card tasks-card"><CardHeader title="Today's tasks" action="View all" onClick={() => setPage('tasks')} /><TaskList tasks={tasks.slice(0, 3)} setTasks={setTasks} /></section>
              <section className="card recent-card"><CardHeader title="Recent leads" action="View all leads" onClick={() => setPage('leads')} /><LeadTable leads={visibleLeads.slice(0, 4)} changeStage={changeStage} compact /></section>
              <section className="card appointments"><CardHeader title="Upcoming appointments" action="Calendar" /><div className="appointment"><div className="date-box"><strong>29</strong><span>JUL</span></div><div><strong>Test drive · Toyota RAV4</strong><span>Olivia Chen · 10:00 AM</span></div></div><div className="appointment"><div className="date-box"><strong>29</strong><span>JUL</span></div><div><strong>Vehicle appraisal</strong><span>Daniel Brooks · 2:30 PM</span></div></div></section>
            </div>
          </>}

          {page === 'leads' && <PageSection title="Leads" subtitle={`${leads.length} sales opportunities`} button="Add lead" onAdd={() => setShowNewLead(true)}><div className="card table-card"><LeadTable leads={visibleLeads} changeStage={changeStage} /></div></PageSection>}
          {page === 'customers' && <PageSection title="Customers" subtitle={`${leads.length} contacts in your dealership`}><div className="customer-grid">{visibleLeads.map((lead) => <div className="card customer" key={lead.id}><div className="contact-avatar">{lead.name.split(' ').map((n) => n[0]).join('')}</div><h3>{lead.name}</h3><span>{lead.email}</span><span>{lead.phone}</span><hr/><small>INTERESTED IN</small><strong>{lead.vehicle}</strong></div>)}</div></PageSection>}
          {page === 'inventory' && <PageSection title="Inventory" subtitle={`${vehicles.filter((v) => v.status === 'Available').length} vehicles available`}><div className="card table-card"><table><thead><tr><th>Vehicle</th><th>Stock #</th><th>Mileage</th><th>Price</th><th>Status</th></tr></thead><tbody>{vehicles.map((v) => <tr key={v.id}><td><strong>{v.year} {v.make} {v.model}</strong><small>{v.trim}</small></td><td>{v.stock}</td><td>{v.mileage.toLocaleString()} km</td><td><strong>{money(v.price)}</strong></td><td><span className={`status ${v.status.toLowerCase()}`}>{v.status}</span></td></tr>)}</tbody></table></div></PageSection>}
          {page === 'tasks' && <PageSection title="Tasks" subtitle={`${tasks.filter((t) => !t.done).length} items left to complete`}><section className="card full-tasks"><TaskList tasks={tasks} setTasks={setTasks} /></section></PageSection>}
        </div>
      </main>

      {showNewLead && <div className="modal-backdrop" onMouseDown={() => setShowNewLead(false)}><div className="modal" onMouseDown={(e) => e.stopPropagation()}><div className="modal-title"><div><h2>Add a new lead</h2><p>Capture a new sales opportunity.</p></div><button onClick={() => setShowNewLead(false)}>×</button></div><form onSubmit={addLead}><label>Full name<input name="name" required placeholder="e.g. Alex Morgan" autoFocus /></label><div className="form-row"><label>Email<input name="email" type="email" placeholder="alex@example.com" /></label><label>Phone<input name="phone" placeholder="(416) 555-0100" /></label></div><label>Vehicle of interest<input name="vehicle" placeholder="2024 Toyota RAV4" /></label><div className="form-row"><label>Lead source<select name="source"><option>Website</option><option>Walk-in</option><option>Referral</option><option>AutoTrader</option><option>Facebook</option><option>Other</option></select></label><label>Estimated value<input name="value" type="number" min="0" placeholder="40000" /></label></div><div className="form-actions"><button type="button" className="secondary" onClick={() => setShowNewLead(false)}>Cancel</button><button className="primary" type="submit">Add lead</button></div></form></div></div>}
    </div>
  )
}

function Stat({ label, value, detail, tone, icon }: { label: string; value: string; detail: string; tone: string; icon: string }) { return <div className="card stat"><div className={`stat-icon ${tone}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div> }
function CardHeader({ title, action, onClick }: { title: string; action: string; onClick?: () => void }) { return <div className="card-header"><h2>{title}</h2><button onClick={onClick}>{action} <span>→</span></button></div> }
function PageSection({ title, subtitle, button, onAdd, children }: { title: string; subtitle: string; button?: string; onAdd?: () => void; children: React.ReactNode }) { return <><div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{button && <button className="primary" onClick={onAdd}>＋ {button}</button>}</div>{children}</> }
function TaskList({ tasks, setTasks }: { tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>> }) { return <div className="task-list">{tasks.map((task) => <label className={task.done ? 'task done' : 'task'} key={task.id}><input type="checkbox" checked={task.done} onChange={() => setTasks((all) => all.map((t) => t.id === task.id ? { ...t, done: !t.done } : t))} /><span className="check">✓</span><div><strong>{task.title}</strong><span>{task.contact}</span></div><time>{task.due}</time></label>)}</div> }
function LeadTable({ leads, changeStage, compact = false }: { leads: Lead[]; changeStage: (id: number, stage: Stage) => void; compact?: boolean }) { return <div className="table-scroll"><table><thead><tr><th>Contact</th><th>Vehicle</th>{!compact && <th>Source</th>}<th>Stage</th><th>Value</th><th>Last contact</th></tr></thead><tbody>{leads.map((lead) => <tr key={lead.id}><td><div className="person"><div className="mini-avatar">{lead.name.split(' ').map((n) => n[0]).join('')}</div><div><strong>{lead.name}</strong><small>{lead.email}</small></div></div></td><td>{lead.vehicle}</td>{!compact && <td>{lead.source}</td>}<td><select className={`stage ${lead.stage.toLowerCase().replace(' ', '-')}`} value={lead.stage} onChange={(e) => changeStage(lead.id, e.target.value as Stage)}>{(['New', 'Contacted', 'Test Drive', 'Negotiation', 'Won', 'Lost'] as Stage[]).map((stage) => <option key={stage}>{stage}</option>)}</select></td><td><strong>{money(lead.value)}</strong></td><td>{lead.lastContact}</td></tr>)}</tbody></table>{leads.length === 0 && <div className="empty">No matching leads found.</div>}</div> }

export default App
