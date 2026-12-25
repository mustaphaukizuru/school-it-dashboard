import React, { useState } from 'react';
import { addTicket, deleteTicket, updateTicket } from '../api';
import { Dialog, PRIORITY, STEPS, Tag, Wait, useData, useForm } from '../ui';

const NEXT = { open: ['in_progress', 'Start'], in_progress: ['closed', 'Finish'], closed: ['open', 'Reopen'] };

function TicketForm({ devices, onClose, onSaved }) {
  const [form, set] = useForm({ title: '', description: '', priority: 'medium', device: '' });
  const [failed, setFailed] = useState(false);
  const submit = async (e) => { e.preventDefault(); try { await addTicket({ ...form, status: 'open', device: form.device || null }); onSaved(); } catch { setFailed(true); } };
  return (
    <Dialog title="New ticket" onClose={onClose}>
      {failed && <p className="error" role="alert">The ticket was not saved. Try again.</p>}
      <form className="form" onSubmit={submit}>
        <label className="wide">What is the problem?<input className="input" required value={form.title} onChange={set('title')} /></label>
        <label>Device<select className="input" value={form.device} onChange={set('device')}><option value="">No device</option>{devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label>Priority<select className="input" value={form.priority} onChange={set('priority')}>{Object.entries(PRIORITY).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select></label>
        <label className="wide">Details<textarea className="input" rows="4" required value={form.description} onChange={set('description')} /></label>
        <div className="actions wide"><button className="btn">Save ticket</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}

export default function Tickets() {
  const { data, error, load } = useData();
  const [adding, setAdding] = useState(false);
  if (!data || error) return <Wait error={error} />;
  const move = async (t) => { await updateTicket(t.id, { status: NEXT[t.status][0] }); load(); };
  const remove = async (t) => { if (window.confirm(`Delete "${t.title}"?`)) { await deleteTicket(t.id); load(); } };
  return (
    <>
      <div className="head"><div><h1>Tickets</h1><p className="muted">{data.tickets.filter((t) => t.status !== 'closed').length} still open</p></div><button className="btn" onClick={() => setAdding(true)}>Add ticket</button></div>
      <div className="board">{Object.entries(STEPS).map(([step, label]) => { const rows = data.tickets.filter((t) => t.status === step); return (
        <section className="col" key={step}><header><h2>{label}</h2><span>{rows.length}</span></header>
          {rows.map((t) => <article className="note" key={t.id} style={{ '--c': PRIORITY[t.priority][3] }}><div><Tag b={PRIORITY[t.priority][1]} f={PRIORITY[t.priority][2]}>{PRIORITY[t.priority][0]}</Tag></div><div><h3>{t.title}</h3><p className="muted">{t.description}</p></div><p>{t.device_name || 'No device'}</p><footer><button className="btn line" onClick={() => move(t)}>{NEXT[t.status][1]}</button><button className="link red" onClick={() => remove(t)}>Delete</button></footer></article>)}
          {!rows.length && <p className="muted" style={{ padding: 8 }}>Nothing here.</p>}
        </section>); })}</div>
      {adding && <TicketForm devices={data.devices} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />}
    </>
  );
}
