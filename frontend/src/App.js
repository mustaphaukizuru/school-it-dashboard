import React from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import Tickets from './pages/Tickets';
import { Icon, Logo } from './ui';
import './styles.css';

const isDemo = process.env.REACT_APP_DEMO === 'true';
const NAV = [['/', 'today', 'Today'], ['/devices', 'devices', 'Devices'], ['/tickets', 'tickets', 'Tickets']];

export default function App() {
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      {isDemo && <p className="demo">Demo with invented data. Try anything: changes stay in this tab and reset when you reload. <a href="https://github.com/mustaphaukizuru/school-it-dashboard">See the code</a></p>}
      <header className="top"><div className="wrap"><Logo /><nav aria-label="Main">{NAV.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : undefined)}><Icon name={icon} />{label}</NavLink>)}</nav></div></header>
      <main className="wrap"><Routes><Route path="/" element={<Dashboard />} /><Route path="/devices" element={<Devices />} /><Route path="/tickets" element={<Tickets />} /></Routes></main>
    </BrowserRouter>
  );
}
