import { useState } from 'react';
import { Btn, Cover, Logo } from '../components';
import {
  ALLERGENS,
  DIET_LABEL,
  EQUIPMENT_LABEL,
  EXPERIENCE_LABEL,
  GOAL_LABEL,
  matchReason,
  suggestPrograms,
} from '../logic';
import { useNav } from '../nav';
import { formFromProfile, parseBody, type BodyForm } from '../bodyStats';
import { BodyStatsFields } from './BodyStats';
import { useStore } from '../store';
import type { Diet, Equipment, Experience, Goal, Profile, Role } from '../types';

export function Splash() {
  const nav = useNav();
  const { state } = useStore();
  return (
    <section className="splash" data-screen="splash">
      <div className="splash-mark">
        <Logo size={72} />
        <p className="kicker">Forgely</p>
        <h1>Strength, shared.</h1>
        <p className="lede">
          Follow one program: the lifting, the meals, the recipes, and the grocery list. The feed is everyone else running it.
        </p>
      </div>
      <div className="splash-actions">
        <Btn className="btn-full" onClick={() =>
            nav.reset(
              state.onboarded
                ? state.profile.role === 'creator' && state.creator.setup
                  ? { name: 'dashboard' }
                  : { name: 'today' }
                : { name: 'role' },
            )
          }>
          {state.onboarded ? 'Continue' : 'Get started'}
        </Btn>
        <p className="fine">
          Prototype with fictional creators and lifters. Your taps stay on this phone. Published previews sign in with Grok Bot.
        </p>
      </div>
    </section>
  );
}

const GOALS: Goal[] = ['muscle', 'strength', 'fat'];
const EXPERIENCES: Experience[] = ['new', 'some', 'advanced'];
const DAYS = [3, 4, 5, 6];
const EQUIPMENT: Equipment[] = ['full', 'barbell', 'home'];
const DIETS: Diet[] = ['any', 'high-protein', 'vegetarian', 'vegan'];

export function Onboarding() {
  const { state, onboard } = useStore();
  const nav = useNav();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.name);
  const role: Role = 'lifter';
  const [goal, setGoal] = useState<Goal | null>(state.onboarded ? state.profile.goal : null);
  const [experience, setExperience] = useState<Experience | null>(state.onboarded ? state.profile.experience : null);
  const [daysPerWeek, setDays] = useState(state.profile.daysPerWeek || 4);
  const [equipment, setEquipment] = useState<Equipment>(state.profile.equipment);
  const [diet, setDiet] = useState<Diet>(state.profile.diet);
  const [allergies, setAllergies] = useState<string[]>(state.profile.allergies);
  const [body, setBody] = useState<BodyForm>(() => formFromProfile(state.profile));
  const bodyParsed = parseBody(body);

  const profile = (): Profile | null => {
    if (!goal || !experience || !role) return null;
    return {
      name: name.trim(),
      role,
      goal,
      experience,
      daysPerWeek,
      equipment,
      diet,
      allergies,
      bio: state.profile.bio,
      photosPrivate: state.profile.photosPrivate,
      gender: body.gender ?? state.profile.gender,
      units: body.units,
      heightCm: bodyParsed.ok ? bodyParsed.heightCm : state.profile.heightCm,
      weightKg: bodyParsed.ok ? bodyParsed.weightKg : state.profile.weightKg,
      bodyStatsSet: bodyParsed.ok && body.gender !== null,
    };
  };

  const ready =
    (step === 0 && name.trim().length > 0 && role) ||
    (step === 1 && goal) ||
    (step === 2 && experience) ||
    (step === 3 && bodyParsed.ok && body.gender !== null) ||
    step === 4 ||
    step === 5;

  const next = () => {
    if (!ready) return;
    if (step < 5) {
      setStep(step + 1);
      return;
    }
    const nextProfile = profile();
    if (!nextProfile) return;
    onboard(nextProfile);
    setStep(6);
  };

  const saved = profile();
  const suggestions = saved ? suggestPrograms(saved) : [];

  return (
    <section className="onboard" data-screen="onboarding">
      {step < 6 ? (
        <div className="step-pips" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <i key={index} className={index <= step ? 'on' : ''} />
          ))}
        </div>
      ) : null}
      <div className="onboard-body">
        {step === 0 ? (
          <>
            <p className="kicker">Welcome</p>
            <h1>What should we call you?</h1>
            <label className="field">
              <span>Name</span>
              <input
                value={name}
                autoComplete="name"
                autoCapitalize="words"
                placeholder="Your name"
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') next();
                }}
              />
            </label>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <p className="kicker">Goal</p>
            <h1>What are you here to forge?</h1>
            <div className="stack">
              {GOALS.map((item) => (
                <Option key={item} title={GOAL_LABEL[item]} on={goal === item} onClick={() => setGoal(item)} />
              ))}
            </div>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <p className="kicker">Experience</p>
            <h1>How long have you been under a bar?</h1>
            <div className="stack">
              {EXPERIENCES.map((item) => (
                <Option
                  key={item}
                  title={EXPERIENCE_LABEL[item]}
                  copy={item === 'new' ? 'The lifts are still new.' : item === 'some' ? 'You know the main patterns.' : 'You’ve trained for years.'}
                  on={experience === item}
                  onClick={() => setExperience(item)}
                />
              ))}
            </div>
          </>
        ) : null}
        {step === 3 ? (
          <>
            <p className="kicker">About you</p>
            <h1>Your starting stats.</h1>
            <p className="lede">Used to track your weight and strength over time. Saved on this phone, and you can change them later in Profile.</p>
            <BodyStatsFields form={body} onChange={setBody} />
          </>
        ) : null}
        {step === 4 ? (
          <>
            <p className="kicker">Schedule</p>
            <h1>Days you can train, and where.</h1>
            <div className="day-picks">
              {DAYS.map((day) => (
                <button key={day} type="button" className={`day-pick ${daysPerWeek === day ? 'on' : ''}`} onClick={() => setDays(day)}>
                  {day}
                </button>
              ))}
            </div>
            <div className="stack">
              {EQUIPMENT.map((item) => (
                <Option key={item} title={EQUIPMENT_LABEL[item]} on={equipment === item} onClick={() => setEquipment(item)} />
              ))}
            </div>
          </>
        ) : null}
        {step === 5 ? (
          <>
            <p className="kicker">Food</p>
            <h1>How should the meals show up?</h1>
            <div className="stack">
              {DIETS.map((item) => (
                <Option key={item} title={DIET_LABEL[item]} on={diet === item} onClick={() => setDiet(item)} />
              ))}
            </div>
            <p className="kicker">Allergies</p>
            <div className="chips wrap">
              {ALLERGENS.map((item) => {
                const on = allergies.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`chip ${on ? 'on' : ''}`}
                    aria-pressed={on}
                    onClick={() => setAllergies((current) => (on ? current.filter((id) => id !== item.id) : [...current, item.id]))}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
        {step === 6 && saved ? (
          <>
            <p className="kicker">For you</p>
            <h1>Programs that fit.</h1>
            <p className="lede">Start one. You can browse the rest after.</p>
            <div className="stack">
              {suggestions.map((program) => (
                <button key={program.id} type="button" className="pcard" onClick={() => nav.push({ name: 'program', programId: program.id })}>
                  <Cover program={program} />
                  <div className="pcard-body">
                    <h2>{program.title}</h2>
                    <p>{matchReason(program, saved)}</p>
                  </div>
                </button>
              ))}
            </div>
            <Btn variant="ghost" className="btn-full" onClick={() => nav.reset({ name: 'discover' })}>
              See all programs
            </Btn>
          </>
        ) : null}
      </div>
      {step < 6 ? (
        <div className="dock">
          {step > 0 ? (
            <Btn variant="ghost" onClick={() => setStep(step - 1)}>
              Back
            </Btn>
          ) : (
            <span />
          )}
          <Btn disabled={!ready} onClick={next}>
            Continue
          </Btn>
        </div>
      ) : null}
    </section>
  );
}

function Option({ title, copy, on, onClick }: { title: string; copy?: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`option ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>
      <span>
        <strong>{title}</strong>
        {copy ? <small>{copy}</small> : null}
      </span>
      <i />
    </button>
  );
}
