// Settings card: install the app on a phone, and morning/evening reminders.
import React, { useEffect, useState } from 'react';
import { Card, H3, PrimaryButton, LinkButton, inputClass } from './ui';
import { canPromptInstall, isInstalled, isIOS, onInstallChange, promptInstall } from '../services/install';
import { getReminders, saveReminders, downloadCalendarReminders, notificationsSupported, requestNotificationPermission } from '../services/reminders';

const PhoneAppPanel: React.FC = () => {
  const [, force] = useState(0);
  const [r, setR] = useState(getReminders());
  const [perm, setPerm] = useState<string>(notificationsSupported() ? Notification.permission : 'unsupported');
  const [added, setAdded] = useState(false);
  useEffect(() => onInstallChange(() => force(n => n + 1)), []);

  const installed = isInstalled();
  const update = (p: Partial<typeof r>) => setR(saveReminders(p));

  const toggleNotify = async () => {
    if (r.notify) return update({ notify: false });
    const result = await requestNotificationPermission();
    setPerm(result);
    if (result === 'granted') update({ notify: true });
  };

  return (
    <Card>
      <div className="mb-2"><H3>Phone app and reminders</H3></div>

      <div className="space-y-3 mb-8">
        <p className="text-sm font-semibold text-text-sage dark:text-stone-light">Put it on your home screen</p>
        {installed ? (
          <p className="text-sm text-accent-sage font-semibold">Installed. You're using the app version.</p>
        ) : canPromptInstall() ? (
          <>
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">Opens like an app, full screen, and works without internet.</p>
            <PrimaryButton onClick={() => promptInstall()}>Install app</PrimaryButton>
          </>
        ) : isIOS() ? (
          <ol className="text-sm text-text-sage/70 dark:text-stone-light/70 list-decimal pl-5 space-y-1">
            <li>Open this page in <b>Safari</b>.</li>
            <li>Tap the <b>Share</b> button (the square with an arrow).</li>
            <li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li>
            <li>On iPhone the home-screen app keeps its own copy of your entries. Make a backup here in Safari first, then choose "Restore from a backup file" when the app opens.</li>
          </ol>
        ) : (
          <ol className="text-sm text-text-sage/70 dark:text-stone-light/70 list-decimal pl-5 space-y-1">
            <li>On Android, open this page in <b>Chrome</b>.</li>
            <li>Tap the <b>⋮</b> menu, then <b>Add to Home screen</b> or <b>Install app</b>.</li>
            <li>On a computer, use the install icon at the right of the address bar.</li>
          </ol>
        )}
        <p className="text-xs text-text-sage/50 dark:text-stone-light/50">Your entries stay on each device separately. To move them, use Backup below.</p>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-semibold text-text-sage dark:text-stone-light">Daily reminders</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs text-text-sage/60 dark:text-stone-light/60">Morning check-in</span>
            <input type="time" className={inputClass} value={r.morning} onChange={e => { update({ morning: e.target.value }); setAdded(false); }} aria-label="Morning reminder time" />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs text-text-sage/60 dark:text-stone-light/60">Evening reflection</span>
            <input type="time" className={inputClass} value={r.evening} onChange={e => { update({ evening: e.target.value }); setAdded(false); }} aria-label="Evening reminder time" />
          </label>
        </div>
        <div className="space-y-2">
          <PrimaryButton onClick={() => { downloadCalendarReminders(r, window.location.origin); setAdded(true); }}>Add reminders to my calendar</PrimaryButton>
          <p className="text-xs text-text-sage/60 dark:text-stone-light/60">
            {added
              ? 'Open the downloaded file and tap Add to put both daily reminders in your calendar. Tapping a reminder links back here.'
              : 'Most reliable: your phone\'s calendar alerts you at these times every day, even when the app is closed.'}
          </p>
        </div>
        {perm !== 'unsupported' && (
          <div className="pt-2">
            <LinkButton onClick={toggleNotify}>{r.notify ? 'Turn off app notifications' : 'Also notify me from the app'}</LinkButton>
            <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">
              {perm === 'denied'
                ? 'Notifications are blocked for this site. You can allow them in your browser settings.'
                : r.notify
                  ? 'On. You get a nudge if the app is open in the background and you haven\'t checked in yet.'
                  : 'Only works while the app is open in the background, so the calendar is the safer choice.'}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PhoneAppPanel;
