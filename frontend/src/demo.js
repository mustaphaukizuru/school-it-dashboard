// Stands in for the Django API in the public demo, so it runs without a server.
// Used only when REACT_APP_DEMO=true. Data lives in memory and resets on reload.
const day = (n) => new Date(Date.now() + n * 864e5).toISOString();

const devices = [
  ['Lab PC 01', '192.0.2.11', 'online', 'Computer lab', 99.2], ['Lab PC 02', '192.0.2.12', 'online', 'Computer lab', 97.8],
  ['Lab PC 03', '192.0.2.13', 'offline', 'Computer lab', 74.1], ['Lab PC 04', '192.0.2.14', 'online', 'Computer lab', 98.4],
  ['Lab printer', '192.0.2.15', 'online', 'Computer lab', 91.6], ['Library printer', '192.0.2.31', 'offline', 'Library', 82.4],
  ['Catalog PC', '192.0.2.32', 'online', 'Library', 98.9], ['Main router', '192.0.2.1', 'online', 'Server room', 99.9],
  ['File server', '192.0.2.2', 'online', 'Server room', 99.7], ['Projector 3B', '192.0.2.44', 'maintenance', 'Classroom 3B', 68.5],
  ['Teacher laptop 3B', '192.0.2.45', 'online', 'Classroom 3B', 96.3], ['Smart board 5A', '192.0.2.51', 'online', 'Classroom 5A', 94.2],
  ['Office laptop 04', '192.0.2.64', 'online', 'Front office', 95.1], ['Card reader', '192.0.2.65', 'online', 'Front office', 99.4],
].map(([name, ip_address, status, location, uptime_percentage], i) => ({
  id: i + 1, name, ip_address, status, location, uptime_percentage, added_date: day(-30 + i),
}));

const tickets = [
  ['Printer shows a paper jam', 'It jams on every second page.', 'open', 'high', 6],
  ['Lab PC 03 does not turn on', 'The light blinks twice and goes off.', 'open', 'high', 3],
  ['Projector lamp is dim', 'The new lamp is on its way.', 'in_progress', 'medium', 10],
  ['Wi-Fi is slow in the library', 'It happens during the lunch break.', 'open', 'medium', 7],
  ['Smart board pen skips', 'Calibrated once, it came back.', 'in_progress', 'low', 12],
  ['New account for a teacher', 'She starts on Monday.', 'in_progress', 'medium', 13],
  ['Install Scratch in the lab', 'Needed for the Grade 6 class.', 'closed', 'low', 1],
  ['Replace a broken mouse', 'Changed for a wired one.', 'closed', 'low', 2],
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
