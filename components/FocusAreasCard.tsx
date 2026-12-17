// Pick the 3 to 5 life areas to focus on this quarter. The rest fold away in the menu.
import React, { useState } from 'react';
import { useAppStore } from '../store';
import { quarterOf, quarterLabel } from '../services/dates';
import { focusIds, previousFocus, toggleFocus, MAX_FOCUS } from '../services/focus';
import { Card, H3, LinkButton, PrimaryButton } from './ui';
import MinimalIcon from './MinimalIcon';

const FocusAreasCard: React.FC = () => {
  const s = useAppStore();
  const q = quarterOf();
  const current = focusIds(s);
  const prev = previousFocus(s);
  const visible = Object.values(s.areas).filter(a => a.visible);
  const [editing, setEditing] = useState(current.length === 0);
  const [draft, setDraft] = useState<string[]>(current);

  const save = () => { s.setFocusAreas(q, draft); setEditing(false); };

  return (
    <Card>
      <div className="flex items-start justify-between gap-4 mb-2">
        <H3>Focus areas · {quarterLabel(q)}</H3>
        {!editing && <LinkButton onClick={() => { setDraft(current); setEditing(true); }}>Change</LinkButton>}
      </div>
      <p className="text-sm text-text-sage/70 dark:text-stone-light/70 mb-5">
        Choose 3 to 5 areas to give your energy to this quarter. The others stay in the menu under "Other areas".
      </p>

      {editing ? (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {visible.map(a => {
              const on = draft.includes(a.id);
              const full = !on && draft.length >= MAX_FOCUS;
              return (
                <button
                  key={a.id}
                  type="button"
                  disabled={full}
                  aria-pressed={on}
                  onClick={() => setDraft(d => toggleFocus(d, a.id))}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all disabled:opacity-30 ${on ? 'bg-text-sage text-white dark:bg-stone-light dark:text-text-sage' : 'border border-secondary-sage/50 text-text-sage dark:text-stone-light'}`}
                >
                  <MinimalIcon icon={a.icon} size={14} color="inherit" />
                  {a.title}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-text-sage/60 dark:text-stone-light/60">
            {draft.length} of {MAX_FOCUS} chosen{draft.length > 0 && draft.length < 3 ? ' · pick at least 3 for a balanced quarter, or keep it this tight if you prefer' : ''}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <PrimaryButton disabled={draft.length === 0} onClick={save}>Save focus areas</PrimaryButton>
            {prev && current.length === 0 && draft.length === 0 && (
              <LinkButton onClick={() => setDraft(prev.ids.slice(0, MAX_FOCUS))}>Use last quarter's ({prev.ids.map(id => s.areas[id]?.title).filter(Boolean).join(', ')})</LinkButton>
            )}
            {current.length > 0 && <LinkButton onClick={() => setEditing(false)}>Cancel</LinkButton>}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {current.map(id => (
            <span key={id} className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm bg-text-sage text-white dark:bg-stone-light dark:text-text-sage">
              <MinimalIcon icon={s.areas[id].icon} size={14} color="inherit" />
              {s.areas[id].title}
            </span>
          ))}
        </div>
      )}
    </Card>
  );
};

export default FocusAreasCard;
