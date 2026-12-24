// Stands in for the Django API in the public demo, so it runs without a server.
// Used only when REACT_APP_DEMO=true. Data lives in memory and resets on reload.
const day = (n) => new Date(Date.now() + n * 864e5).toISOString();

const devices = [
  ['Lab PC 01', '192.0.2.11', 'online', 'Computer Lab 1', 99.2],
  ['Lab PC 02', '192.0.2.12', 'online', 'Computer Lab 1', 97.8],
  ['Library printer', '192.0.2.31', 'offline', 'Library', 82.4],
  ['Main router', '192.0.2.1', 'online', 'Server Room', 99.9],
  ['Projector 3B', '192.0.2.44', 'maintenance', 'Classroom 3B', 68.5],
  ['Office laptop 04', '192.0.2.64', 'online', 'Admin Office', 95.1],
].map(([name, ip_address, status, location, uptime_percentage], i) => ({
  id: i + 1, name, ip_address, status, location, uptime_percentage, added_date: day(-30 + i),
}));

const tickets = [
  ['Printer shows a paper jam', 'It jams on every second page.', 'open', 'high', 3],
  ['Projector lamp is dim', 'The replacement lamp is on order.', 'in_progress', 'medium', 5],
  ['Wi-Fi is slow in the library', 'It happens during the lunch break.', 'open', 'medium', 4],
  ['Install Scratch on lab computers', 'Needed for the Grade 6 class.', 'closed', 'low', 1],
].map(([title, description, status, priority, device], i) => ({
  id: i + 1, title, description, status, priority, device, created_at: day(-i), updated_at: day(-i),
}));

const db = { devices, tickets };
let nextId = 100;
const isActive = (t) => t.status !== 'closed';

function present(table, row) {
  if (table === 'devices') {
    return { ...row, ticket_count: db.tickets.filter((t) => t.device === row.id && isActive(t)).length };
  }
  return { ...row, device_name: db.devices.find((d) => d.id === row.device)?.name };
}

function stats() {
  const by = (table, status) => db[table].filter((r) => r.status === status).length;
  return {
    devices: { total: db.devices.length, online: by('devices', 'online'), offline: by('devices', 'offline'), maintenance: by('devices', 'maintenance') },
    tickets: { open: by('tickets', 'open'), in_progress: by('tickets', 'in_progress'), closed: by('tickets', 'closed'), high_priority: db.tickets.filter((t) => t.priority === 'high' && isActive(t)).length },
  };
}

export default async function demoAdapter(config) {
  const reply = (data, status = 200) => ({ data, status, statusText: '', headers: {}, config });
  const [table, id] = config.url.split('/api/')[1].split('/').filter(Boolean);
  if (table === 'stats') return reply(stats());

  const body = config.data ? JSON.parse(config.data) : {};
  if ('device' in body) body.device = body.device ? Number(body.device) : null;
  switch (config.method) {
    case 'post': {
      const now = new Date().toISOString();
      const row = { uptime_percentage: 100, ...body, id: nextId++, added_date: now, created_at: now, updated_at: now };
      db[table].unshift(row);
      return reply(present(table, row), 201);
    }
    case 'patch':
      return reply(present(table, Object.assign(db[table].find((r) => r.id === Number(id)), body)));
    case 'delete':
      db[table] = db[table].filter((r) => r.id !== Number(id));
      if (table === 'devices') db.tickets.forEach((t) => { if (t.device === Number(id)) t.device = null; });
      return reply(null, 204);
    default:
      return reply(db[table].map((r) => present(table, r)));
  }
}
