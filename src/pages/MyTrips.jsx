import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';

export default function MyTrips() {
  const { trips, updateTrip, deleteTrip } = useApp();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('upcoming');
  const [expanded, setExpanded] = useState(null);
  const filtered = useMemo(() => trips
    .filter(t => t.destination.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sort === 'oldest'
      ? a.createdAt.localeCompare(b.createdAt)
      : new Date(a.start) - new Date(b.start)), [trips, search, sort]);

  function save(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    updateTrip(editing.id, { start: f.get('start'), end: f.get('end'), budget: Number(f.get('budget')), travellers: Number(f.get('travellers')), notes: f.get('notes') });
    setEditing(null);
  }
  function toggleChecklist(trip, itemId) {
    updateTrip(trip.id, { checklist: (trip.checklist || []).map(item => item.id === itemId ? { ...item, done: !item.done } : item) });
  }
  function toggleDay(trip, dayNumber) {
    updateTrip(trip.id, { itinerary: (trip.itinerary || []).map(day => day.day === dayNumber ? { ...day, completed: !day.completed } : day) });
  }

  return <div className="page-shell">
    <section className="page-intro trips-intro"><span className="eyebrow">YOUR PERSONAL TRAVEL DASHBOARD</span><h1>Every detail.<br/><em>One journey.</em></h1><p>Your itinerary, preparation checklist and budget — all together, ready to update whenever plans change.</p></section>
    <section className="section trips-section">
      <div className="trips-toolbar">
        <label className="search-field"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a trip..." aria-label="Search trips"/></label>
        <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort trips"><option value="upcoming">Upcoming first</option><option value="oldest">Oldest saved</option></select>
        <Link to="/planner" className="button primary small">+ Plan a trip</Link>
      </div>
      {filtered.length === 0 ? <div className="empty-state"><span className="empty-number">{trips.length === 0 ? '00' : '—'}</span><h2>{trips.length === 0 ? 'Your next story is waiting.' : 'No trips match that search.'}</h2><p>{trips.length === 0 ? 'Build your first itinerary and keep every detail in one place.' : 'Try searching for another destination.'}</p>{trips.length === 0 && <Link className="button primary" to="/planner">Plan your first trip <span>→</span></Link>}</div>
      : <div className="trip-list">{filtered.map(trip => {
        const place = destinations.find(d => d.name === trip.destination);
        const checklist = trip.checklist || [];
        const done = checklist.filter(item => item.done).length;
        const progress = checklist.length ? Math.round(done / checklist.length * 100) : 0;
        const isOpen = expanded === trip.id;
        return <article className="trip-dashboard-card" key={trip.id}>
          <div className="trip-card">
            <img src={place?.image || ''} alt={trip.destination}/>
            <div className="trip-card-main">
              <span className="eyebrow">{(trip.interests || [trip.style]).filter(Boolean).join(' · ')}</span>
              <h3>{trip.destination}</h3>
              <p>{new Date(`${trip.start}T00:00:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})} — {new Date(`${trip.end}T00:00:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</p>
              <div className="trip-details"><span>{trip.travellers} traveller{trip.travellers > 1 ? 's' : ''}</span><span>₹{Number(trip.budget).toLocaleString('en-IN')} budget</span><span>{trip.itinerary?.length || 0} itinerary days</span></div>
              {checklist.length > 0 && <div className="trip-progress"><div><span>Preparation progress</span><b>{done}/{checklist.length} complete</b></div><span className="progress-track"><i style={{width:`${progress}%`}}/></span></div>}
              {trip.notes && <p className="trip-notes">{trip.notes}</p>}
            </div>
            <div className="trip-actions"><button className="button outline small" onClick={() => setExpanded(isOpen ? null : trip.id)}>{isOpen ? 'Hide plan' : 'Open trip'}</button><button className="button outline small" onClick={() => setEditing(trip)}>Edit details</button><button className="delete-button" onClick={() => { if (window.confirm(`Delete your ${trip.destination} trip?`)) deleteTrip(trip.id); }}>Delete</button></div>
          </div>
          {isOpen && <div className="trip-workspace">
            <div className="workspace-heading"><div><span className="eyebrow">YOUR DAY-BY-DAY PLAN</span><h3>Make the days count.</h3></div><span className="workspace-meta">{trip.itinerary?.length || 0} days · {trip.interests?.length || 0} interests</span></div>
            {trip.itinerary?.length ? <div className="itinerary-list">{trip.itinerary.map(day => <section className={`itinerary-day ${day.completed ? 'day-complete' : ''}`} key={day.day}>
              <div className="day-number">DAY <b>{String(day.day).padStart(2,'0')}</b></div>
              <div className="day-content"><div className="day-title-row"><h4>{day.title}</h4><span>{day.focus}</span></div><div className="day-activities"><p><b>Morning</b>{day.morning}</p><p><b>Afternoon</b>{day.afternoon}</p><p><b>Evening</b>{day.evening}</p></div></div>
              <label className="day-done"><input type="checkbox" checked={!!day.completed} onChange={() => toggleDay(trip, day.day)}/> Done</label>
            </section>)}</div> : <p className="workspace-empty">This trip was saved with the earlier planner. Edit it or create a new trip to generate a full itinerary.</p>}
            <div className="workspace-lower">
              <section className="workspace-panel"><span className="eyebrow">BEFORE YOU GO</span><h4>Travel checklist</h4>
                {checklist.length ? <div className="saved-checklist">{checklist.map(item => <label key={item.id} className={item.done ? 'checked-item' : ''}><input type="checkbox" checked={!!item.done} onChange={() => toggleChecklist(trip, item.id)}/><span><small>{item.group}</small>{item.label}</span></label>)}</div> : <p className="workspace-empty">No checklist saved for this older trip.</p>}
              </section>
              <section className="workspace-panel"><span className="eyebrow">MONEY MATTERS</span><h4>Budget breakdown</h4>
                {trip.budgetBreakdown?.length ? <div className="budget-lines">{trip.budgetBreakdown.map(line => <div key={line.label}><span>{line.label}</span><b>₹{Number(line.amount).toLocaleString('en-IN')}</b></div>)}</div> : <p className="workspace-empty">Budget estimate: ₹{Number(trip.budget).toLocaleString('en-IN')}. Add a new trip to generate a suggested breakdown.</p>}
                <p className="budget-disclaimer">Planning estimates only. Adjust these amounts to match real quotes and bookings.</p>
              </section>
            </div>
          </div>}
        </article>;
      })}</div>}
    </section>
    {editing && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setEditing(null); }}><form className="edit-modal" onSubmit={save}><button type="button" className="modal-close" onClick={() => setEditing(null)} aria-label="Close">×</button><span className="eyebrow">UPDATE YOUR PLAN</span><h2>Edit {editing.destination}</h2><label>Start date<input name="start" type="date" defaultValue={editing.start} required/></label><label>End date<input name="end" type="date" defaultValue={editing.end} required/></label><label>Travellers<input name="travellers" type="number" min="1" defaultValue={editing.travellers} required/></label><label>Budget (₹)<input name="budget" type="number" min="1" defaultValue={editing.budget} required/></label><label>Notes<textarea name="notes" rows="3" defaultValue={editing.notes}/></label><button className="button primary full" type="submit">Save changes</button></form></div>}
  </div>;
}
