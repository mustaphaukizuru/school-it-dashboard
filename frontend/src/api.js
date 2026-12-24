import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

const http = axios.create();
if (process.env.REACT_APP_DEMO === 'true') {
  http.defaults.adapter = require('./demo').default;
}

export const getStats     = ()       => http.get(`${BASE}/stats/`);
export const getDevices   = ()       => http.get(`${BASE}/devices/`);
export const addDevice    = (d)      => http.post(`${BASE}/devices/`, d);
export const updateDevice = (id, d)  => http.patch(`${BASE}/devices/${id}/`, d);
export const deleteDevice = (id)     => http.delete(`${BASE}/devices/${id}/`);
export const getTickets   = ()       => http.get(`${BASE}/tickets/`);
export const addTicket    = (t)      => http.post(`${BASE}/tickets/`, t);
export const updateTicket = (id, t)  => http.patch(`${BASE}/tickets/${id}/`, t);
export const deleteTicket = (id)     => http.delete(`${BASE}/tickets/${id}/`);
