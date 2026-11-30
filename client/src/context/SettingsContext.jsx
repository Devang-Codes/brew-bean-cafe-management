import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const fallback = {
  cafe_name: 'Brew & Bean', tagline: 'Small batch coffee and slow mornings in Mumbai.', about_story: '', phone: '', email: '',
  address: '', opening_time: '08:00', closing_time: '22:00', gst_percent: '5', instagram: '#', facebook: '#', x: '#',
  cancel_cutoff_hours: '2', reservation_duration: '90'
};
const SettingsContext = createContext({ settings: fallback, refresh: () => {} });

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(fallback);
  const refresh = () => api.get('/settings').then((s) => setSettings({ ...fallback, ...s })).catch(() => {});
  useEffect(() => { refresh(); }, []);
  return <SettingsContext.Provider value={{ settings, refresh }}>{children}</SettingsContext.Provider>;
}
export const useSettings = () => useContext(SettingsContext);
