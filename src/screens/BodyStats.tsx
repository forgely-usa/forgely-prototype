import { useEffect, useMemo, useState } from 'react';
import { Btn, Icon } from '../components';
import {
  GENDER_LABEL,
  GENDER_OPTIONS,
  LIFTS,
  RANGE,
  bestPerDate,
  dateStr,
  dateTs,
  epley,
  fmtDate,
  fmtDateLong,
  formFromProfile,
  formatHeight,
  formatLift,
  kgToLb,
  lbToKg,
  liftRows,
  liftValue,
  parseBody,
  switchFormUnits,
  todayStr,
  weightRows,
  weightUnit,
  weightValue,
  type BodyForm,
} from '../bodyStats';
import { useStore } from '../store';
import type { LiftId } from '../types';

// ---------- chart ----------

export type ChartPoint = { t: number; v: number; sample?: boolean };

export function LineChart({ points, unit, label, decimals = 0 }: { points: ChartPoint[]; unit: string; label: string; decimals?: number }) {
  const W = 340;
  const H = 200;
  const L = 46;
  const R = 14;
  const T = 16;
  const B = 30;
  if (!points.length) {
    return <div className="chart-empty">No entries yet. Add one below to start the chart.</div>;
  }
  const sorted = [...points].sort((a, b) => a.t - b.t);
  const day = 86400000;
  let t0 = sorted[0]!.t;
  let t1 = sorted[sorted.length - 1]!.t;
  if (t1 - t0 < day) {
    t0 -= 3.5 * day;
    t1 += 3.5 * day;
  }
  let vMin = Math.min(...sorted.map((p) => p.v));
  let vMax = Math.max(...sorted.map((p) => p.v));
  if (vMax - vMin < 0.0001) {
    vMin -= 1;
    vMax += 1;
  }
  const pad = (vMax - vMin) * 0.18;
  vMin -= pad;
  vMax += pad;
  const x = (t: number) => L + ((t - t0) / (t1 - t0)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - vMin) / (vMax - vMin)) * (H - T - B);
  const path = sorted.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
  const area = `${path} L${x(sorted[sorted.length - 1]!.t).toFixed(1)} ${H - B} L${x(sorted[0]!.t).toFixed(1)} ${H - B} Z`;
  const yTicks = [0, 1, 2, 3].map((i) => vMin + ((vMax - vMin) * i) / 3);
  const xTicks = [0, 0.5, 1].map((f) => t0 + (t1 - t0) * f);
  const fmt = (v: number) => v.toFixed(decimals);
  return (
    <svg className="line-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-points={sorted.length}>
      <defs>
        <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" className="chart-stop-a" />
          <stop offset="100%" className="chart-stop-b" />
        </linearGradient>
      </defs>
      {yTicks.map((v) => (
        <g key={v}>
          <line className="chart-grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
          <text className="chart-axis" x={L - 8} y={y(v) + 4} textAnchor="end">
            {fmt(v)}
          </text>
        </g>
      ))}
      {xTicks.map((t, i) => (
        <text key={i} className="chart-axis" x={x(t)} y={H - 8} textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}>
          {fmtDate(dateStr(new Date(t)))}
        </text>
      ))}
      {sorted.length > 1 ? <path className="chart-area" d={area} /> : null}
      {sorted.length > 1 ? <path className="chart-line" d={path} /> : null}
      {sorted.map((p) => (
        <circle key={p.t} className={`chart-dot ${p.sample ? 'sample' : ''}`} cx={x(p.t)} cy={y(p.v)} r={4.5}>
          <title>
            {fmtDateLong(dateStr(new Date(p.t)))}: {fmt(p.v)} {unit}
            {p.sample ? ' (sample)' : ''}
          </title>
        </circle>
      ))}
    </svg>
  );
}

function ChartLegend({ hasSample }: { hasSample: boolean }) {
  return (
    <p className="chart-legend">
      <i className="dot real" /> Logged
      {hasSample ? (
        <>
          <i className="dot sample" /> Sample
        </>
      ) : null}
    </p>
  );
}

// ---------- body form ----------

export function BodyStatsFields({ form, onChange }: { form: BodyForm; onChange: (next: BodyForm) => void }) {
  const parsed = parseBody(form);
  const heightTouched = form.units === 'metric' ? form.cm !== '' : form.ft !== '' || form.inch !== '';
  const heightError = !parsed.ok && heightTouched ? parsed.heightError : undefined;
  const weightError = !parsed.ok && form.wt !== '' ? parsed.weightError : undefined;
  return (
    <div className="body-fields">
      <p className="kicker">Units</p>
      <div className="seg two" role="group" aria-label="Units">
        <button type="button" className={form.units === 'imperial' ? 'on' : ''} aria-pressed={form.units === 'imperial'} onClick={() => onChange(switchFormUnits(form, 'imperial'))}>
          Imperial · ft, lb
        </button>
        <button type="button" className={form.units === 'metric' ? 'on' : ''} aria-pressed={form.units === 'metric'} onClick={() => onChange(switchFormUnits(form, 'metric'))}>
          Metric · cm, kg
        </button>
      </div>
      <p className="kicker">Gender</p>
      <div className="gender-grid" role="group" aria-label="Gender">
        {GENDER_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`chip ${form.gender === option.id ? 'on' : ''}`}
            aria-pressed={form.gender === option.id}
            onClick={() => onChange({ ...form, gender: option.id })}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="kicker">Height</p>
      {form.units === 'imperial' ? (
        <div className="unit-row">
          <label className="unit-input">
            <input inputMode="numeric" aria-label="Height feet" placeholder="5" value={form.ft} onChange={(event) => onChange({ ...form, ft: event.target.value.replace(/[^0-9]/g, '').slice(0, 1) })} />
            <span>ft</span>
          </label>
          <label className="unit-input">
            <input inputMode="decimal" aria-label="Height inches" placeholder="9" value={form.inch} onChange={(event) => onChange({ ...form, inch: event.target.value.replace(/[^0-9.]/g, '').slice(0, 4) })} />
            <span>in</span>
          </label>
        </div>
      ) : (
        <div className="unit-row">
          <label className="unit-input">
            <input inputMode="numeric" aria-label="Height centimeters" placeholder="175" value={form.cm} onChange={(event) => onChange({ ...form, cm: event.target.value.replace(/[^0-9.]/g, '').slice(0, 5) })} />
            <span>cm</span>
          </label>
        </div>
      )}
      {heightError ? <p className="field-error" role="alert">{heightError}</p> : null}
      <p className="kicker">Weight</p>
      <div className="unit-row">
        <label className="unit-input">
          <input
            inputMode="decimal"
            aria-label="Weight"
            placeholder={form.units === 'metric' ? '75' : '165'}
            value={form.wt}
            onChange={(event) => onChange({ ...form, wt: event.target.value.replace(/[^0-9.]/g, '').slice(0, 6) })}
          />
          <span>{weightUnit(form.units)}</span>
        </label>
      </div>
      {weightError ? <p className="field-error" role="alert">{weightError}</p> : null}
    </div>
  );
}

// ---------- profile sections ----------

export function BodyStatsCard() {
  const { state, setBody, patchProfile, notify } = useStore();
  const p = state.profile;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<BodyForm>(() => formFromProfile(p));
  const parsed = parseBody(form);
  const canSave = parsed.ok && form.gender !== null;
  const set = p.bodyStatsSet;
  return (
    <div className="card body-card" data-section="body-stats">
      <div className="between">
        <p className="kicker">Body stats</p>
        {!editing ? (
          <div className="seg two mini" role="group" aria-label="Display units">
            <button type="button" className={p.units === 'imperial' ? 'on' : ''} aria-pressed={p.units === 'imperial'} onClick={() => patchProfile({ units: 'imperial' })}>
              ft · lb
            </button>
            <button type="button" className={p.units === 'metric' ? 'on' : ''} aria-pressed={p.units === 'metric'} onClick={() => patchProfile({ units: 'metric' })}>
              cm · kg
            </button>
          </div>
        ) : null}
      </div>
      {!editing ? (
        <>
          <div className="stat-row">
            <div>
              <strong>{set ? GENDER_LABEL[p.gender].replace('Prefer not to say', '—') : '—'}</strong>
              <span>Gender</span>
            </div>
            <div>
              <strong>{set ? formatHeight(p.heightCm, p.units) : '—'}</strong>
              <span>Height</span>
            </div>
            <div>
              <strong>{set ? `${weightValue(p.weightKg, p.units)} ${weightUnit(p.units)}` : '—'}</strong>
              <span>Weight</span>
            </div>
          </div>
          {!set ? <p className="fine">Not set yet. Add your stats to personalize your charts. Until then the app uses neutral defaults.</p> : null}
          <Btn
            variant="ghost"
            className="btn-full"
            onClick={() => {
              setForm(formFromProfile(p));
              setEditing(true);
            }}
          >
            {set ? 'Edit stats' : 'Add your stats'}
          </Btn>
        </>
      ) : (
        <>
          <BodyStatsFields form={form} onChange={setForm} />
          <div className="inline-actions">
            <Btn
              disabled={!canSave}
              onClick={() => {
                if (!parsed.ok || form.gender === null) return;
                patchProfile({ units: form.units });
                setBody({ gender: form.gender, heightCm: parsed.heightCm, weightKg: parsed.weightKg });
                setEditing(false);
                notify('Stats saved.');
              }}
            >
              Save stats
            </Btn>
            <Btn variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Btn>
          </div>
        </>
      )}
    </div>
  );
}

function SampleNotice() {
  const { state, clearSampleStats, notify } = useStore();
  const has = state.weightLog.some((entry) => entry.sample) || state.liftLog.some((entry) => entry.sample);
  if (!has) return null;
  return (
    <div className="card sample-card" data-section="sample-notice">
      <p className="kicker">Sample data</p>
      <p>The earlier weights and lifts in these charts are made-up sample history so they aren’t empty. Your own entries are mixed in as you add them.</p>
      <Btn
        variant="ghost"
        onClick={() => {
          clearSampleStats();
          notify('Sample data cleared.');
        }}
      >
        Clear sample data
      </Btn>
    </div>
  );
}

function signed(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(decimals));
  if (rounded === 0) return '0';
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(decimals)}`;
}

export function WeightSection() {
  const { state, addWeight, deleteWeight, notify } = useStore();
  const units = state.profile.units;
  const unit = weightUnit(units);
  const rows = useMemo(() => weightRows(state.weightLog), [state.weightLog]);
  const desc = [...rows].reverse();
  const [date, setDate] = useState(todayStr());
  const [value, setValue] = useState('');
  const [all, setAll] = useState(false);
  const shown = all ? desc : desc.slice(0, 6);
  const points: ChartPoint[] = rows.map((row) => ({ t: dateTs(row.date), v: weightValue(row.kg, units), sample: row.sample }));
  const first = rows[0];
  const last = rows[rows.length - 1];
  const add = () => {
    const raw = Number(value);
    const lo = units === 'metric' ? RANGE.weightKg[0] : RANGE.weightLb[0];
    const hi = units === 'metric' ? RANGE.weightKg[1] : RANGE.weightLb[1];
    if (!value.trim() || !Number.isFinite(raw) || raw < lo || raw > hi) {
      notify(`Enter a weight between ${lo} and ${hi} ${unit}.`);
      return;
    }
    if (!date || date > todayStr()) {
      notify('Pick today or an earlier date.');
      return;
    }
    const existed = state.weightLog.some((entry) => entry.date === date);
    addWeight(date, units === 'metric' ? raw : lbToKg(raw));
    setValue('');
    notify(existed ? 'Updated the entry for that date.' : 'Weight added.');
  };
  return (
    <div data-section="weight">
      <div className="section-head">
        <h2>Body weight</h2>
        <span>{rows.length} entries</span>
      </div>
      <div className="card chart-card">
        <LineChart points={points} unit={unit} label={`Body weight over time in ${unit}`} decimals={1} />
        <ChartLegend hasSample={rows.some((row) => row.sample)} />
        {first && last && rows.length > 1 ? (
          <p className="chart-summary">
            Latest <strong>{weightValue(last.kg, units)} {unit}</strong> · {signed(weightValue(last.kg, units) - weightValue(first.kg, units), 1)} {unit} since {fmtDate(first.date)}
          </p>
        ) : null}
      </div>
      <form
        className="log-form"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <label>
          <span>Date</span>
          <input type="date" aria-label="Weight date" value={date} max={todayStr()} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label>
          <span>Weight ({unit})</span>
          <input inputMode="decimal" aria-label="Weight entry" placeholder={units === 'metric' ? '75.0' : '165.0'} value={value} onChange={(event) => setValue(event.target.value.replace(/[^0-9.]/g, '').slice(0, 6))} />
        </label>
        <Btn type="submit" variant="tiny">
          Add
        </Btn>
      </form>
      <table className="data-table" aria-label="Body weight log">
        <thead>
          <tr>
            <th>Date</th>
            <th>Weight</th>
            <th>Change</th>
            <th aria-label="Delete" />
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => {
            const change = row.change === null ? null : units === 'metric' ? row.change : kgToLb(row.change);
            return (
              <tr key={row.id} data-weight-row={row.date}>
                <td>
                  {fmtDate(row.date)}
                  {row.sample ? <em className="tag">Sample</em> : null}
                  {row.id === 'w-onboard' ? <em className="tag start">Start</em> : null}
                </td>
                <td>
                  {weightValue(row.kg, units)} {unit}
                </td>
                <td className={change === null ? '' : change < 0 ? 'down' : change > 0 ? 'up' : ''}>{change === null ? '—' : `${signed(change, 1)} ${unit}`}</td>
                <td>
                  <button type="button" className="row-x" aria-label={`Delete weight entry for ${row.date}`} onClick={() => deleteWeight(row.id)}>
                    <Icon name="close" size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!rows.length ? <p className="fine">No weight entries yet.</p> : null}
      {desc.length > 6 ? (
        <button type="button" className="text-link" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${desc.length}`}
        </button>
      ) : null}
    </div>
  );
}

export function StrengthSection() {
  const { state, addLift, deleteLift, notify } = useStore();
  const units = state.profile.units;
  const unit = weightUnit(units);
  const [lift, setLift] = useState<LiftId>('bench');
  const [date, setDate] = useState(todayStr());
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const all = useMemo(() => liftRows(state), [state]);
  const mine = all.filter((row) => row.lift === lift);
  const best = bestPerDate(mine);
  const points: ChartPoint[] = best.map((row) => ({ t: dateTs(row.date), v: liftValue(row.e1rm, units), sample: row.source === 'sample' }));
  const label = LIFTS.find((item) => item.id === lift)?.label ?? 'Lift';
  const recent = [...best].reverse().slice(0, 5);
  const first = best[0];
  const last = best[best.length - 1];
  const w = Number(weight);
  const r = Number(reps);
  const wLo = units === 'metric' ? RANGE.liftKg[0] : RANGE.liftLb[0];
  const wHi = units === 'metric' ? RANGE.liftKg[1] : RANGE.liftLb[1];
  const valid = weight.trim() !== '' && Number.isFinite(w) && w >= wLo && w <= wHi && Number.isInteger(r) && r >= RANGE.reps[0] && r <= RANGE.reps[1];
  const previewLb = valid ? epley(units === 'metric' ? kgToLb(w) : w, r) : null;
  const submit = () => {
    if (!valid) {
      notify(`Enter a weight (${wLo}–${wHi} ${unit}) and reps (1–20).`);
      return;
    }
    if (!date || date > todayStr()) {
      notify('Pick today or an earlier date.');
      return;
    }
    addLift(lift, date, units === 'metric' ? kgToLb(w) : w, r);
    setWeight('');
    setReps('');
    notify(`${label} set logged.`);
  };
  return (
    <div data-section="strength">
      <div className="section-head">
        <h2>Strength</h2>
        <span>Est. 1RM</span>
      </div>
      <div className="chips wrap lift-tabs" role="group" aria-label="Lift">
        {LIFTS.map((item) => (
          <button key={item.id} type="button" className={`chip ${lift === item.id ? 'on' : ''}`} aria-pressed={lift === item.id} onClick={() => setLift(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="card chart-card">
        <p className="chart-title">{label} · estimated 1RM ({unit})</p>
        <LineChart points={points} unit={unit} label={`${label} estimated one-rep max over time in ${unit}`} decimals={0} />
        <ChartLegend hasSample={best.some((row) => row.source === 'sample')} />
        {first && last && best.length > 1 ? (
          <p className="chart-summary">
            Now <strong>{liftValue(last.e1rm, units)} {unit}</strong> · {signed(liftValue(last.e1rm, units) - liftValue(first.e1rm, units), 0)} {unit} since {fmtDate(first.date)}
          </p>
        ) : null}
      </div>
      <p className="kicker">Recent top sets</p>
      <table className="data-table" aria-label={`Recent top sets for ${label}`}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Top set</th>
            <th>Est. 1RM</th>
            <th aria-label="Delete" />
          </tr>
        </thead>
        <tbody>
          {recent.map((row) => (
            <tr key={row.id} data-lift-row={row.date}>
              <td>
                {fmtDate(row.date)}
                {row.source === 'sample' ? <em className="tag">Sample</em> : null}
                {row.source === 'workout' ? <em className="tag start">Workout</em> : null}
              </td>
              <td>
                {formatLift(row.weight, units)} × {row.reps}
              </td>
              <td>{formatLift(row.e1rm, units)}</td>
              <td>
                {row.source !== 'workout' ? (
                  <button type="button" className="row-x" aria-label={`Delete ${label} entry for ${row.date}`} onClick={() => deleteLift(row.id)}>
                    <Icon name="close" size={16} />
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!recent.length ? <p className="fine">No {label.toLowerCase()} sets yet. Log one below, or finish a workout that includes it.</p> : null}
      <p className="kicker">Log a {label.toLowerCase()} set</p>
      <form
        className="log-form lift-form"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label>
          <span>Weight ({unit})</span>
          <input inputMode="decimal" aria-label="Lift weight" placeholder={units === 'metric' ? '80' : '185'} value={weight} onChange={(event) => setWeight(event.target.value.replace(/[^0-9.]/g, '').slice(0, 6))} />
        </label>
        <label>
          <span>Reps</span>
          <input inputMode="numeric" aria-label="Lift reps" placeholder="5" value={reps} onChange={(event) => setReps(event.target.value.replace(/[^0-9]/g, '').slice(0, 2))} />
        </label>
        <label>
          <span>Date</span>
          <input type="date" aria-label="Lift date" value={date} max={todayStr()} onChange={(event) => setDate(event.target.value)} />
        </label>
        <Btn type="submit" variant="tiny">
          Log
        </Btn>
      </form>
      <p className="fine epley">
        {previewLb !== null ? <strong>Est. 1RM {formatLift(previewLb, units)} · </strong> : null}
        Epley: 1RM = weight × (1 + reps ÷ 30). Workouts you finish in the app that include {label.toLowerCase()} are added automatically.
      </p>
    </div>
  );
}

export function StatsSections() {
  const { state, seedStats } = useStore();
  useEffect(() => {
    if (!state.statsSeeded) seedStats();
  }, [state.statsSeeded, seedStats]);
  return (
    <>
      <BodyStatsCard />
      <SampleNotice />
      <WeightSection />
      <StrengthSection />
    </>
  );
}
