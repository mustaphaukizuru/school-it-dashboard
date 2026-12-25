import React from 'react';
import { Link } from 'react-router-dom';
import { DEVICE, Dot, PRIORITY, Tag, Wait, useData } from '../ui';

const RANK = { high: 0, medium: 1, low: 2 };

export default function Dashboard() {
  const { data, error } = useData();
  if (!data || error) return <Wait error={error} />;
  const { devices, tickets } = data;
  const active = tickets.filter((t) => t.status !== 'closed').sort((a, b) => RANK[a.priority] - RANK[b.priority]);
  const urgent = active.filter((t) => t.priority === 'high').length;
  const down = devices.filter((d) => d.status !== 'online').length;
  const rooms = Object.entries(devices.reduce((all, d) => { const key = d.location || 'No room'; (all[key] ||= []).push(d); return all; }, {}));
  const lowest = [...devices].sort((a, b) => a.uptime_percentage - b.uptime_percentage).slice(0, 6);
  const byRoom = rooms.map(([room, list]) => ({ room, count: active.filter((t) => list.some((d) => d.id === t.device)).length })).filter((r) => r.count).sort((a, b) => b.count - a.count);

  return (
    <>
      <div className="head"><div><h1>{!devices.length ? 'Add your first device' : down ? `${down} ${down === 1 ? 'device needs' : 'devices need'} you` : 'Everything is working'}</h1><p className="muted">{devices.length ? `${devices.length - down} of ${devices.length} are working right now.` : 'Each room appears here with its devices.'}</p></div>{devices.length ? <Link className="btn" to="/tickets">Open tickets</Link> : <Link className="btn" to="/devices">Go to devices</Link>}</div>
      <div className="grid">
        <section className="card school c8">
          <header><h2>The school right now</h2><p className="key">{Object.entries(DEVICE).map(([k, [label]]) => <span key={k}><Dot status={k} />{label}</span>)}</p></header>
          <svg className="roof" viewBox="0 0 800 74" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74V58h330l70-52 70 52h330v16z" fill="#b94f35" /><circle cx="400" cy="42" r="13" fill="#fff" /><path d="M400 34v8l6 4" stroke="#18191d" strokeWidth="2.500" fill="none" /></svg>
          <div className="building">{rooms.map(([room, list]) => <div key={room} className={`room ${list.some((d) => d.status === 'offline') ? 'bad' : list.some((d) => d.status === 'maintenance') ? 'warn' : ''}`}><h3>{room}</h3><ul>{list.map((d) => <li key={d.id}><Dot status={d.status} title={`${d.name}: ${DEVICE[d.status][0]}`} /></li>)}</ul></div>)}</div>
        </section>
        <div className="c4 stack">
          <div className={`card count ${urgent ? 'alert' : ''}`}><div><h2>Urgent tickets</h2><p>Answer these first</p></div><span className="big">{urgent}</span></div>
          <div className="card count calm"><div><h2>Open tickets</h2><p>To do and doing</p></div><span className="big">{active.length}</span></div>
          <section className="card"><header><h2>Next in line</h2></header><ul>{active.slice(0, 3).map((t) => <li className="tick" key={t.id}><div><Tag b={PRIORITY[t.priority][1]} f={PRIORITY[t.priority][2]}>{PRIORITY[t.priority][0]}</Tag></div><h3>{t.title}</h3><p className="muted">{t.device_name || 'No device'}</p></li>)}</ul>{!active.length && <p className="muted">No open tickets.</p>}</section>
        </div>
        <section className="card c7"><header><h2>Least reliable devices</h2><p className="muted">Time working</p></header><ul className="up">{lowest.map((d) => <li key={d.id}><span>{d.name}</span><i style={{ '--w': `${d.uptime_percentage}%`, '--c': d.uptime_percentage < 80 ? '#c8321f' : d.uptime_percentage < 95 ? '#e09b00' : '#1e7b46' }} /><span className="n">{d.uptime_percentage}%</span></li>)}</ul>{!lowest.length && <p className="muted">No devices yet.</p>}</section>
        <section className="card c5"><header><h2>Open tickets by room</h2></header><ul className="up rooms">{byRoom.map((r) => <li key={r.room}><span>{r.room}</span><i style={{ '--w': `${(r.count / byRoom[0].count) * 100}%`, '--c': '#ffc526' }} /><span className="n">{r.count}</span></li>)}</ul>{!byRoom.length && <p className="muted">No open tickets.</p>}</section>
      </div>
    </>
  );
}
