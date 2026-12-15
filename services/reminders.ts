// Morning and evening check-in reminders.
// Two ways: calendar events (work even when the app is closed) and
// notifications while the app is open in the background.
import { DailyCheckIn } from '../types';
import { localDate } from './dates';

const KEY = 'intention-architect-reminders';

export interface ReminderSettings {
  morning: string;          // "HH:MM"
  evening: string;
  notify: boolean;          // notifications while the app is open
  lastMorning?: string;     // date last sent
  lastEvening?: string;
}

const DEFAULTS: ReminderSettings = { morning: '07:00', evening: '20:30', notify: false };

export const getReminders = (): ReminderSettings => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULTS;
  }
};

export const saveReminders = (r: Partial<ReminderSettings>) => {
  const next = { ...getReminders(), ...r };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
};

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export const requestNotificationPermission = async () => {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.requestPermission();
};

const show = async (title: string, body: string) => {
  const options: NotificationOptions = { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: title };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return reg.showNotification(title, options);
  } catch { /* fall through */ }
  try { new Notification(title, options); } catch { /* some phones only allow service-worker notifications */ }
};

// Called every 30 seconds while the app is open.
export const checkReminders = (checkIns: Record<string, DailyCheckIn>) => {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  const r = getReminders();
  if (!r.notify) return;
  const today = localDate();
  const now = new Date().toTimeString().slice(0, 5);
  const c = checkIns[today];
  if (now >= r.morning && now < r.evening && r.lastMorning !== today && !c?.morning) {
    saveReminders({ lastMorning: today });
    show('Good morning ☀️', 'Take two minutes to set your intention for today.');
  } else if (now >= r.evening && r.lastEvening !== today && !c?.evening) {
    saveReminders({ lastEvening: today });
    show('Evening reflection 🌙', 'How did today go? Note a win and three things you are grateful for.');
  }
};

// A calendar file with two daily repeating events, each with an alert.
export const downloadCalendarReminders = (r: ReminderSettings, appUrl: string) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  const d = new Date();
  const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const at = (t: string) => t.replace(':', '') + '00';
  const end = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const total = h * 60 + m + 10;
    return `${pad(Math.floor(total / 60) % 24)}${pad(total % 60)}00`;
  };
  const event = (uid: string, time: string, title: string, desc: string) => [
    'BEGIN:VEVENT',
    `UID:${uid}-${date}@intention-architect`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${date}T${at(time)}`,
    `DTEND:${date}T${end(time)}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${title}`,
    `DESCRIPTION:${desc}\\n${appUrl}`,
    `URL:${appUrl}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
  ];
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Intention Architect//Reminders//EN',
    'CALSCALE:GREGORIAN',
    ...event('morning', r.morning, 'Morning intention ☀️', 'Open Intention Architect and set your intention for today.'),
    ...event('evening', r.evening, 'Evening reflection 🌙', 'Open Intention Architect: a win, three gratitudes, one reframe.'),
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'intention-architect-reminders.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
