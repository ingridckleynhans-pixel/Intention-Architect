import React, { useRef, useState } from 'react';
import { exportBackup, importBackup, getLastBackupDate } from '../services/backup';

const BackupPanel: React.FC = () => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [lastBackup, setLastBackup] = useState<Date | null>(getLastBackupDate());

  const handleExport = () => {
    try {
      exportBackup();
      setLastBackup(new Date());
      setMessage('Backup downloaded. Keep it somewhere safe, like Google Drive or iCloud.');
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm('Restoring replaces everything currently in the app with the backup. Continue?')) return;
    try {
      await importBackup(file);
      window.location.reload();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  return (
    <section className="bg-white dark:bg-stone-dark rounded-[32px] p-8 border border-secondary-sage/30 dark:border-white/10 space-y-4">
      <div>
        <h3 className="text-sm font-header font-black uppercase tracking-[0.2em] text-text-sage dark:text-stone-light">Backup your data</h3>
        <p className="text-sm text-text-sage/70 dark:text-stone-light/70 mt-2">
          Everything you write is saved only in this browser. Download a backup regularly, and use it to restore on a new phone or computer.
        </p>
        <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mt-2">
          {lastBackup ? `Last backup: ${lastBackup.toLocaleDateString()}` : 'No backup yet.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleExport} className="px-6 py-3 rounded-2xl bg-text-sage dark:bg-stone-light text-white dark:text-text-sage text-xs font-black uppercase tracking-widest hover:bg-accent-sage transition-colors">
          Download backup
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="px-6 py-3 rounded-2xl border border-secondary-sage/50 dark:border-white/20 text-text-sage dark:text-stone-light text-xs font-black uppercase tracking-widest hover:border-accent-sage transition-colors">
          Restore from backup
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
      </div>
      {message && <p className="text-sm text-accent-sage">{message}</p>}
    </section>
  );
};

export default BackupPanel;
