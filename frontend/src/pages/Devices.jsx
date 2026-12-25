import React, { useState } from 'react';
import { addDevice, deleteDevice, updateDevice } from '../api';
import { DEVICE, Dialog, Dot, Tag, Wait, useData, useForm } from '../ui';

function DeviceForm({ device, onClose, onSaved }) {
  const [form, set] = useForm({ name: device?.name || '', ip_address: device?.ip_address || '', location: device?.location || '', status: device?.status || 'online' });
  const [failed, setFailed] = useState(false);
  const submit = async (e) => { e.preventDefault(); try { await (device ? updateDevice(device.id, form) : addDevice(form)); onSaved(); } catch { setFailed(true); } };
  return (
    <Dialog title={device ? 'Edit device' : 'New device'} onClose={onClose}>
      {failed && <p className="error" role="alert">The device was not saved. Try again.</p>}
      <form className="form" onSubmit={submit}>
        <label className="wide">Name<input className="input" required value={form.name} onChange={set('name')} /></label>
        <label>Room<input className="input" value={form.location} onChange={set('location')} /></label>
        <label>IP address<input className="input" required value={form.ip_address} onChange={set('ip_address')} /></label>
        <label className="wide">State<select className="input" value={form.status} onChange={set('status')}>{Object.entries(DEVICE).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select></label>
        <div className="actions wide"><button className="btn">Save device</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}

export default function Devices() {
  const { data, error, load } = useData();
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);
  if (!data || error) return <Wait error={error} />;
  const rows = data.devices.filter((d) => !filter || d.status === filter);
  const remove = async (d) => { if (window.confirm(`Delete ${d.name}?`)) { await deleteDevice(d.id); load(); } };
  return (
    <>
      <div className="head"><div><h1>Devices</h1><p className="muted">{data.devices.length} in the inventory</p></div><button className="btn" onClick={() => setEditing({})}>Add device</button></div>
      <div className="chips">{[['', 'All'], ...Object.entries(DEVICE).map(([k, [label]]) => [k, label])].map(([k, label]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}</div>
      <div className="card table-wrap"><table>
        <thead><tr><th>Device</th><th>State</th><th className="opt">Time working</th><th className="opt">Open tickets</th><th /></tr></thead>
        <tbody>
          {rows.map((d) => <tr key={d.id}><td><strong>{d.name}</strong><small>{d.location || 'No room'}, {d.ip_address}</small></td><td><Tag b={DEVICE[d.status][2]} f={DEVICE[d.status][3]}>{DEVICE[d.status][0]}</Tag></td><td className="opt"><span className="meter" style={{ '--w': `${d.uptime_percentage}%`, '--c': d.uptime_percentage < 80 ? '#c8321f' : d.uptime_percentage < 95 ? '#e09b00' : '#1e7b46' }} />{d.uptime_percentage}%</td><td className="opt">{d.ticket_count}</td><td className="n"><button className="link" onClick={() => setEditing(d)}>Edit</button><button className="link red" onClick={() => remove(d)}>Delete</button></td></tr>)}
          {!rows.length && <tr><td colSpan="5">No devices in this state. <Dot status="online" /></td></tr>}
        </tbody>
      </table></div>
      {editing && <DeviceForm device={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}
