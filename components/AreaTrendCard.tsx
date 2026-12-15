// "How it's going" for one life area: 4-week activity, direction, and a quick life-wheel rating.
import React, { useState } from 'react';
import { useAppStore } from '../store';
import { areaTrend, TREND_LABEL } from '../services/areaTrends';
import { localDate, parseLocal, quarterOf } from '../services/dates';
import { Card, Label, LinkButton, PrimaryButton } from './ui';

export const MiniBars: React.FC<{ counts: number[]; tall?: boolean }> = ({ counts, tall }) => {
  const max = Math.max(1, ...counts);
  return (
    <div className={`flex items-end gap-1.5 ${tall ? 'h-16' : 'h-6'}`} aria-hidden="true">
      {counts.map((c, i) => (
        <span
          key={i}
          className={`block ${tall ? "w-8" : "w-2.5"} rounded-t-md bg-accent-sage`}
          style={{ height: `${Math.max(8, (c / max) * 100)}%`, opacity: c === 0 ? 0.2 : i === counts.length - 1 ? 1 : 0.5 }}
        />
      ))}
    </div>
  );
};

const AreaTrendCard: React.FC<{ areaId: string }> = ({ areaId }) => {
  const s = useAppStore();
  const t = areaTrend(s, areaId);
  const label = TREND_LABEL[t.direction];
  const [rating, setRating] = useState<number | null>(null);

  const saveRating = () => {
    if (rating === null) return;
    const q = quarterOf();
    const current = s.lifeWheels.find(w => quarterOf(parseLocal(w.date)) === q);
    s.saveLifeWheel(current
      ? { ...current, scores: { ...current.scores, [areaId]: rating } }
      : { id: `wheel-${Date.now()}`, date: localDate(), scores: { [areaId]: rating } });
    setRating(null);
  };

  const weekLabel = (i: number) => (i === 3 ? 'This week' : i === 2 ? 'Last week' : `${3 - i} weeks ago`);

  return (
    <Card>
      <Label>How it's going</Label>
      <div className="grid sm:grid-cols-2 gap-8">
        <div>
          <p className={`text-2xl font-header font-black ${label.tone}`}>{label.arrow} {label.text}</p>
          <p className="text-xs text-text-sage/60 dark:text-stone-light/60 mt-1 mb-4">
            {t.direction === 'quiet'
              ? 'No ticks, priorities or focus here in the last 4 weeks.'
              : 'Habits ticked, priorities worked on and morning focus, over the last 4 weeks.'}
          </p>
          <MiniBars counts={t.weeks.map(w => w.count)} tall />
          <div className="flex gap-1.5 mt-1">
            {t.weeks.map((w, i) => (
              <span key={w.weekStart} className="w-8 text-center text-[10px] text-text-sage/50 dark:text-stone-light/50" title={weekLabel(i)}>{w.count}</span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs text-text-sage/60 dark:text-stone-light/60">Life-wheel score</p>
          {rating === null ? (
            <>
              <p className="text-2xl font-header font-black text-text-sage dark:text-stone-light">
                {t.score !== undefined ? `${t.score}/10` : 'Not rated'}
                {t.scoreChange ? <span className={`ml-2 text-sm ${t.scoreChange > 0 ? 'text-accent-sage' : 'text-accent-coral'}`}>{t.scoreChange > 0 ? '+' : ''}{t.scoreChange}</span> : null}
              </p>
              <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mb-3">{t.scoredThisQuarter ? 'Rated this quarter.' : 'How satisfied are you here right now?'}</p>
              <LinkButton onClick={() => setRating(t.score ?? 5)}>{t.scoredThisQuarter ? 'Update rating' : 'Rate it now'}</LinkButton>
            </>
          ) : (
            <div className="space-y-3 mt-2">
              <div className="flex justify-between text-sm font-semibold text-text-sage dark:text-stone-light"><span>1</span><span>{rating}/10</span><span>10</span></div>
              <input type="range" min={1} max={10} value={rating} onChange={e => setRating(Number(e.target.value))} className="w-full accent-accent-sage" aria-label="Life-wheel score" />
              <div className="flex gap-4 items-center">
                <PrimaryButton onClick={saveRating}>Save</PrimaryButton>
                <LinkButton onClick={() => setRating(null)}>Cancel</LinkButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default AreaTrendCard;
