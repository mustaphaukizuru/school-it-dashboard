import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getDevices, getTickets } from './api';

export const DEVICE = { online: ['Working', '#1e7b46', 'var(--ok-50)', 'var(--ok)'], offline: ['Offline', '#c8321f', 'var(--bad-50)', 'var(--bad)'], maintenance: ['In repair', '#e09b00', 'var(--warn-50)', 'var(--warn)'] };
export const PRIORITY = { high: ['Urgent', 'var(--bad-50)', 'var(--bad)', '#c8321f'], medium: ['Normal', 'var(--warn-50)', 'var(--warn)', '#e09b00'], low: ['Can wait', '#e9e9e3', 'var(--ink-2)', '#9b9ca3'] };
export const STEPS = { open: 'To do', in_progress: 'Doing', closed: 'Done' };

export const Tag = ({ b, f, children }) => <span className="tag" style={{ '--b': b, '--f': f }}>{children}</span>;
export const Dot = ({ status, title }) => <span className={`dot ${status}`} style={{ '--c': DEVICE[status][1] }} title={title} />;

// A school bell. The clapper is a check in motion: it rings, someone answers.
export const Logo = () => (
  <span className="logo">
    <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 44a22 22 0 0 1 44 0z" fill="#18191d" /><path d="M6 44h52v7H6z" fill="#18191d" /><circle cx="32" cy="15" r="6" fill="#18191d" /><path d="M20 40a12 12 0 0 1 9-11" fill="none" stroke="#ffc526" strokeWidth="4.500" strokeLinecap="round" /></svg>
    Timbre
  </span>
);

export function useData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    try {
      const [devices, tickets] = await Promise.all([getDevices(), getTickets()]);
      setData({ devices: devices.data, tickets: tickets.data });
      setError(false);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { data, error, load };
}

export const Wait = ({ error }) => (error ? <p className="error">The server did not answer. Check that the API is running, then reload.</p> : <p className="muted">Loading…</p>);

export function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el.showModal(); return () => el.close(); }, []);
  return <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}><h2>{title}</h2>{children}</dialog>;
}

export function useForm(initial) {
  const [form, setForm] = useState(initial);
  return [form, (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))];
}
