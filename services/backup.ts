// Backup and restore of all app data (everything is stored in this browser's localStorage).
const STORAGE_KEY = 'intention-architect-state';
const LAST_BACKUP_KEY = 'intention-architect-last-backup';

export const getLastBackupDate = (): Date | null => {
  const v = localStorage.getItem(LAST_BACKUP_KEY);
  return v ? new Date(v) : null;
};

export const daysSinceLastBackup = (): number | null => {
  const last = getLastBackupDate();
  if (!last) return null;
  return Math.floor((Date.now() - last.getTime()) / 86400000);
};

export const exportBackup = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) throw new Error('There is no data to back up yet.');
  const payload = {
    app: 'intention-architect',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: JSON.parse(raw),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  a.href = url;
  a.download = `intention-architect-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
};

// Reads a backup file, checks it, and replaces the current data. Returns the backup's export date.
export const importBackup = async (file: File): Promise<string> => {
  const text = await file.text();
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('This file is not a valid backup.');
  }
  if (parsed?.app !== 'intention-architect' || !parsed?.data?.state) {
    throw new Error('This file is not an Intention Architect backup.');
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
  return parsed.exportedAt || '';
};
