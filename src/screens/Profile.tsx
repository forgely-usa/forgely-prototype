import { useState } from 'react';
import { Avatar, Btn, Empty, Icon, PhotoButton, TopBar } from '../components';
import { shrinkImage } from '../photos';
import {
  DIET_LABEL,
  EQUIPMENT_LABEL,
  EXPERIENCE_LABEL,
  GOAL_LABEL,
  eatenMeals,
  getProgram,
  loadLine,
  loggedSessions,
  uid,
  weekdayIndex,
} from '../logic';
import { useNav } from '../nav';
import { SwitchRoleCard } from './Creator';
import { StatsSections } from './BodyStats';
import { useStore } from '../store';

export function Profile() {
  const store = useStore();
  const nav = useNav();
  const { state } = store;
  const program = getProgram(state, state.activeProgramId);
  const [editing, setEditing] = useState(false);
  const sessions = loggedSessions(state.logs);
  const meals = eatenMeals(state.meals);
  return (
    <section className="screen" data-screen="profile">
      <header className="hero-head">
        <div>
          <p className="kicker">{state.profile.role === 'creator' ? 'Creator' : 'Lifter'}</p>
          <h1>You</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Edit setup" onClick={() => nav.push({ name: 'onboarding' })}>
          <Icon name="more" />
        </button>
      </header>
      <div className="profile-hero">
        <Avatar person={{ name: state.profile.name || 'You', hue: 22 }} size={76} photo={state.profilePhoto} />
        <PhotoButton
          label="Photo"
          onPick={(file) => {
            shrinkImage(file, 320)
              .then((photo) => store.setProfilePhoto(photo))
              .catch(() => store.notify('Could not read that photo.'));
          }}
        />
        {editing ? (
          <label className="field">
            <span>Name</span>
            <input value={state.profile.name} onChange={(event) => store.patchProfile({ name: event.target.value })} />
          </label>
        ) : (
          <h2>{state.profile.name || 'Add your name'}</h2>
        )}
        {editing ? (
          <label className="field">
            <span>Bio</span>
            <textarea maxLength={160} value={state.profile.bio} onChange={(event) => store.patchProfile({ bio: event.target.value })} />
          </label>
        ) : (
          <p>{state.profile.bio}</p>
        )}
        <button type="button" className="text-link" onClick={() => setEditing((value) => !value)}>
          {editing ? 'Done' : 'Edit name and bio'}
        </button>
      </div>
      <div className="chips wrap">
        <span className="chip on">{GOAL_LABEL[state.profile.goal]}</span>
        <span className="chip">{EXPERIENCE_LABEL[state.profile.experience]}</span>
        <span className="chip">{state.profile.daysPerWeek} days</span>
        <span className="chip">{EQUIPMENT_LABEL[state.profile.equipment]}</span>
        <span className="chip">{DIET_LABEL[state.profile.diet]}</span>
      </div>
      <div className="stat-row">
        <div>
          <strong>{sessions}</strong>
          <span>Sessions</span>
        </div>
        <div>
          <strong>{meals}</strong>
          <span>Meals</span>
        </div>
        <div>
          <strong>{state.prs.length}</strong>
          <span>PRs</span>
        </div>
      </div>
      {program ? (
        <button type="button" className="card program-mini" onClick={() => nav.push({ name: 'program', programId: program.id })}>
          <p className="kicker">Following</p>
          <strong>{program.title}</strong>
          <span>
            Week {state.week} of {program.weeks}
          </span>
        </button>
      ) : (
        <Empty title="Not following yet" body="Discover a program to fill Today." action={<Btn onClick={() => nav.tab('discover')}>Discover</Btn>} />
      )}
      <StatsSections />
      <div className="section-head">
        <h2>Personal records</h2>
      </div>
      <div className="stack tight">
        {state.prs.map((pr) => (
          <div key={pr.id} className="pr-row">
            <div>
              <strong>{pr.exercise}</strong>
              <small>{pr.detail}</small>
            </div>
            <span>{loadLine(pr.weight, pr.reps)}</span>
          </div>
        ))}
        {!state.prs.length ? <p className="fine">Log a heavier set to put a record here.</p> : null}
      </div>
      <div className="section-head">
        <h2>Progress photos</h2>
        <span>{state.profile.photosPrivate ? 'Private' : 'Can be shared'}</span>
      </div>
      <div className="photo-grid">
        {state.progressPhotos.map((photo, index) => (
          <button key={photo.slice(0, 32) + index} type="button" className="photo-tile" onClick={() => store.removeProgressPhoto(index)} aria-label="Remove progress photo">
            <img src={photo} alt="" />
          </button>
        ))}
        <PhotoButton
          label="Add"
          onPick={(file) => {
            shrinkImage(file)
              .then((photo) => store.addProgressPhoto(photo))
              .catch(() => store.notify('Could not read that photo.'));
          }}
        />
      </div>
      <p className="fine">{state.profile.photosPrivate ? 'Only you can see these. Turn sharing on to post one.' : 'Sharing is on. A photo can go to your program feed.'}</p>
      <label className="switch-row">
        <span>Keep progress photos private</span>
        <button type="button" className={`switch ${state.profile.photosPrivate ? 'on' : ''}`} aria-pressed={state.profile.photosPrivate} onClick={() => store.patchProfile({ photosPrivate: !state.profile.photosPrivate })}>
          <i />
        </button>
      </label>
      {!state.profile.photosPrivate && state.progressPhotos.length ? (
        <Btn
          variant="ghost"
          onClick={() => {
            if (!program) {
              store.notify('Start a program before posting.');
              return;
            }
            const photo = state.progressPhotos[state.progressPhotos.length - 1];
            store.addPost({
              id: uid('post'),
              programId: program.id,
              authorId: 'me',
              kind: 'progress',
              time: 'Just now',
              text: `Week ${state.week} check-in.`,
              image: photo,
              kudos: 0,
              comments: [],
            });
            store.notify('Shared to the program feed.');
            nav.tab('feed');
          }}
        >
          Share latest photo
        </Btn>
      ) : null}
      <SwitchRoleCard />
      <div className="stack link-list">
        <button type="button" onClick={() => nav.push({ name: 'notifications' })}>
          Notifications <Icon name="chevron" size={16} />
        </button>
        {state.profile.role === 'creator' ? (
          <>
            <button type="button" onClick={() => nav.push({ name: 'studio' })}>
              Creator studio <Icon name="chevron" size={16} />
            </button>
            <button type="button" onClick={() => nav.push({ name: 'payouts' })}>
              Sales and payouts <Icon name="chevron" size={16} />
            </button>
          </>
        ) : null}
        <button type="button" onClick={() => nav.push({ name: 'onboarding' })}>
          Edit setup <Icon name="chevron" size={16} />
        </button>
        <button
          type="button"
          onClick={() => {
            store.reset();
            nav.reset({ name: 'splash' });
          }}
        >
          Reset this phone
        </button>
      </div>
      <p className="fine">Fictional sample data. Nobody here is a real person, and nothing is charged.</p>
    </section>
  );
}

export function Notifications() {
  const { state, patchNotifs } = useStore();
  const program = getProgram(state, state.activeProgramId);
  const today = program?.days[weekdayIndex()];
  const items = [
    state.notifs.plan
      ? {
          id: 'plan',
          title: 'Today is ready',
          body: today ? `${today.exercises.length ? today.name : 'Rest'} and ${today.meals.length} meals are on the plan.` : 'Pick a program to fill the day.',
        }
      : null,
    state.notifs.social ? { id: 'kudos', title: 'Casey Nguyen', body: 'gave kudos on a session in the feed.' } : null,
    state.notifs.social ? { id: 'comment', title: 'Avery Cole', body: 'commented: leave the grindy rep.' } : null,
    state.notifs.updates ? { id: 'update', title: 'Coach note', body: 'A pinned note is at the top of the program feed.' } : null,
    state.notifs.grocery ? { id: 'shop', title: 'Shop the week', body: 'The grocery list is built from this week’s meals.' } : null,
  ].filter((item): item is { id: string; title: string; body: string } => Boolean(item));
  return (
    <section className="screen" data-screen="notifications">
      <TopBar title="Notifications" />
      <div className="stack tight">
        {items.map((item) => (
          <article key={item.id} className="card note-card">
            <strong>{item.title}</strong>
            <p>{item.body}</p>
          </article>
        ))}
        {!items.length ? <p className="fine">Everything is off. The bell stays quiet.</p> : null}
      </div>
      <h2>Settings</h2>
      <Toggle label="Today’s plan" on={state.notifs.plan} onClick={() => patchNotifs({ plan: !state.notifs.plan })} />
      <Toggle label="Kudos and comments" on={state.notifs.social} onClick={() => patchNotifs({ social: !state.notifs.social })} />
      <Toggle label="Program updates" on={state.notifs.updates} onClick={() => patchNotifs({ updates: !state.notifs.updates })} />
      <Toggle label="Grocery reminder" on={state.notifs.grocery} onClick={() => patchNotifs({ grocery: !state.notifs.grocery })} />
    </section>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <label className="switch-row">
      <span>{label}</span>
      <button type="button" className={`switch ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>
        <i />
      </button>
    </label>
  );
}
