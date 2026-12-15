import { useState } from 'react';
import { Avatar, Btn, CreatorBadge, Empty, Icon, Plate, Sheet, TopBar } from '../components';
import { recipes } from '../data';
import { allComments, feedFor, findPost, getPerson, getProgram, uid } from '../logic';
import { useNav } from '../nav';
import { useStore } from '../store';
import type { Comment, FeedPost } from '../types';

export function Feed() {
  const { state, toggleKudos, notify } = useStore();
  const nav = useNav();
  const program = getProgram(state, state.activeProgramId);
  const [composer, setComposer] = useState(false);
  const [personId, setPersonId] = useState<string | null>(null);
  if (!program) {
    return (
      <section className="screen" data-screen="feed">
        <header className="hero-head">
          <h1>Feed</h1>
        </header>
        <Empty title="The feed follows a program" body="Start one and you’ll see the people running it with you." action={<Btn onClick={() => nav.tab('discover')}>Discover</Btn>} />
      </section>
    );
  }
  const posts = feedFor(state, program.id);
  return (
    <section className="screen" data-screen="feed">
      <header className="hero-head">
        <div>
          <p className="kicker">{program.title}</p>
          <h1>Feed</h1>
        </div>
        <Btn variant="tiny" onClick={() => setComposer(true)}>
          Post
        </Btn>
      </header>
      <div className="stack">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            pressed={Boolean(state.kudos[post.id])}
            onKudos={() => toggleKudos(post.id)}
            onOpen={() => nav.push({ name: 'post', postId: post.id })}
            onPerson={() => setPersonId(post.authorId)}
          />
        ))}
      </div>
      {!posts.length ? <Empty title="Quiet in here" body="Be the first to post a session or a prep note." /> : null}
      {composer ? <Composer programId={program.id} onClose={() => setComposer(false)} /> : null}
      {personId ? (
        <PersonSheet
          personId={personId}
          onClose={() => setPersonId(null)}
          onBlock={() => {
            if (personId === 'me') {
              notify('That’s you.');
              return;
            }
            notify('Blocked on this phone.');
          }}
        />
      ) : null}
    </section>
  );
}

export function PostCard({
  post,
  pressed,
  onKudos,
  onOpen,
  onPerson,
}: {
  post: FeedPost;
  pressed: boolean;
  onKudos: () => void;
  onOpen: () => void;
  onPerson: () => void;
}) {
  const { state } = useStore();
  const person = getPerson(state.profile, post.authorId);
  const comments = allComments(post, state.extraComments);
  const count = post.kudos + (pressed ? 1 : 0);
  const showPhoto = Boolean(post.image) && !(post.authorId === 'me' && post.kind === 'progress' && state.profile.photosPrivate);
  return (
    <article className={`post kind-${post.kind}`}>
      <header>
        <button type="button" className="person-btn" onClick={onPerson}>
          <Avatar person={person} photo={person.id === 'me' ? state.profilePhoto : undefined} />
          <span>
            <strong>
              {person.name}
              {person.kind === 'creator' ? <CreatorBadge small /> : null}
            </strong>
            <small>
              {post.pinned ? 'Pinned · ' : ''}
              {post.time}
            </small>
          </span>
        </button>
        {post.pinned ? <Icon name="pin" size={16} /> : null}
      </header>
      <button type="button" className="post-body" onClick={onOpen}>
        {post.kind === 'pr' ? <span className="pr-pill">PR</span> : null}
        {post.kind === 'meal' ? <Plate colors={recipes[2]?.plate ?? ['#c9843a', '#efe6d2', '#3f7d4e']} /> : null}
        {post.kind === 'form' ? (
          <span className="poster">
            <Icon name="play" />
            Form check
          </span>
        ) : null}
        {showPhoto && post.image ? <img src={post.image} alt="" className="post-photo" /> : null}
        <p>{post.text}</p>
        {post.stats ? (
          <div className="meta-row">
            {post.stats.map((stat) => (
              <span key={stat.label}>
                {stat.label} {stat.value}
              </span>
            ))}
          </div>
        ) : null}
      </button>
      <footer>
        <button type="button" className={`kudos ${pressed ? 'on' : ''}`} aria-pressed={pressed} onClick={onKudos}>
          <Icon name="flame" size={16} /> {count}
        </button>
        <button type="button" className="kudos" onClick={onOpen}>
          <Icon name="chat" size={16} /> {comments.length}
        </button>
      </footer>
    </article>
  );
}

function Composer({ programId, onClose }: { programId: string; onClose: () => void }) {
  const { addPost, state } = useStore();
  const [text, setText] = useState('');
  const [meal, setMeal] = useState(true);
  return (
    <Sheet title="Post to the feed" onClose={onClose}>
      <div className="seg">
        <button type="button" className={meal ? 'on' : ''} onClick={() => setMeal(true)}>
          Meal prep
        </button>
        <button type="button" className={!meal ? 'on' : ''} onClick={() => setMeal(false)}>
          Note
        </button>
      </div>
      <textarea value={text} placeholder={meal ? 'What did you pack?' : 'Say something to the program.'} onChange={(event) => setText(event.target.value)} />
      <Btn
        className="btn-full"
        disabled={!text.trim()}
        onClick={() => {
          addPost({
            id: uid('post'),
            programId,
            authorId: 'me',
            kind: meal ? 'meal' : 'note',
            time: 'Just now',
            text: text.trim(),
            kudos: 0,
            comments: [],
          });
          onClose();
        }}
      >
        Post as {state.profile.name.split(' ')[0] || 'you'}
      </Btn>
    </Sheet>
  );
}

function PersonSheet({ personId, onClose, onBlock }: { personId: string; onClose: () => void; onBlock: () => void }) {
  const { state, blockAuthor } = useStore();
  const person = getPerson(state.profile, personId);
  return (
    <Sheet title={person.name} onClose={onClose}>
      <p className="fine">{person.kind === 'creator' ? 'Sample creator' : 'Sample lifter'}</p>
      <p>{person.bio || 'On this program.'}</p>
      {personId !== 'me' ? (
        <Btn
          variant="danger"
          className="btn-full"
          onClick={() => {
            blockAuthor(personId);
            onBlock();
            onClose();
          }}
        >
          Block
        </Btn>
      ) : null}
    </Sheet>
  );
}

export function PostDetail({ postId }: { postId: string }) {
  const { state, toggleKudos, addComment, hidePost, blockAuthor, notify } = useStore();
  const nav = useNav();
  const post = findPost(state.userPosts, postId, state);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState(false);
  if (!post || state.hiddenPostIds.includes(post.id)) {
    return (
      <section className="screen" data-screen="post">
        <TopBar title="Post" />
        <Empty title="Post hidden" body="It’s off your feed on this phone." />
      </section>
    );
  }
  const person = getPerson(state.profile, post.authorId);
  const comments = allComments(post, state.extraComments);
  const tops = comments.filter((comment) => !comment.replyTo);
  const pressed = Boolean(state.kudos[post.id]);
  const showPhoto = Boolean(post.image) && !(post.authorId === 'me' && post.kind === 'progress' && state.profile.photosPrivate);
  return (
    <section className="screen" data-screen="post">
      <TopBar
        title="Post"
        right={
          <button type="button" className="icon-btn" aria-label="More" onClick={() => setMenu(true)}>
            <Icon name="more" />
          </button>
        }
      />
      <header className="post-head">
        <Avatar person={person} photo={person.id === 'me' ? state.profilePhoto : undefined} />
        <span>
          <strong>{person.name}</strong>
          <small>{post.time}</small>
        </span>
      </header>
      {post.kind === 'form' ? (
        <button type="button" className="poster large" onClick={() => notify('The clip isn’t in this prototype. The thread is.')}>
          <Icon name="play" size={28} />
          Form-check video
        </button>
      ) : null}
      {showPhoto && post.image ? <img src={post.image} alt="" className="post-photo" /> : null}
      <p>{post.text}</p>
      <button type="button" className={`kudos ${pressed ? 'on' : ''}`} aria-pressed={pressed} onClick={() => toggleKudos(post.id)}>
        <Icon name="flame" size={16} /> Kudos {post.kudos + (pressed ? 1 : 0)}
      </button>
      <h2>Comments</h2>
      <div className="stack tight">
        {tops.map((comment) => (
          <div key={comment.id}>
            <CommentRow comment={comment} onReply={() => setReplyTo(comment)} />
            {comments
              .filter((reply) => reply.replyTo === comment.id)
              .map((reply) => (
                <CommentRow key={reply.id} comment={reply} nested />
              ))}
          </div>
        ))}
        {!comments.length ? <p className="fine">No comments yet.</p> : null}
      </div>
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          addComment(post.id, text, replyTo?.id);
          setText('');
          setReplyTo(null);
        }}
      >
        {replyTo ? <p className="fine">Replying to {getPerson(state.profile, replyTo.authorId).name}</p> : null}
        <input
          aria-label="Comment"
          placeholder={replyTo ? 'Write a reply' : 'Add a comment'}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Btn type="submit" variant="tiny" disabled={!text.trim()}>
          Send
        </Btn>
      </form>
      {menu ? (
        <Sheet title="Post" onClose={() => setMenu(false)}>
          <Btn variant="ghost" className="btn-full" onClick={() => { setMenu(false); setReport(true); }}>
            Report
          </Btn>
          {post.authorId !== 'me' ? (
            <Btn
              variant="danger"
              className="btn-full"
              onClick={() => {
                blockAuthor(post.authorId);
                notify('Blocked on this phone.');
                nav.back();
              }}
            >
              Block {person.name.split(' ')[0]}
            </Btn>
          ) : null}
        </Sheet>
      ) : null}
      {report ? (
        <Sheet title="Report" onClose={() => setReport(false)}>
          {['Spam', 'Harassment', 'Inappropriate photo', 'Other'].map((reason) => (
            <Btn
              key={reason}
              variant="ghost"
              className="btn-full"
              onClick={() => {
                hidePost(post.id);
                notify('Reported. It’s hidden on this phone.');
                nav.back();
              }}
            >
              {reason}
            </Btn>
          ))}
        </Sheet>
      ) : null}
    </section>
  );
}

function CommentRow({ comment, nested = false, onReply }: { comment: Comment; nested?: boolean; onReply?: () => void }) {
  const { state } = useStore();
  const person = getPerson(state.profile, comment.authorId);
  return (
    <div className={`comment ${nested ? 'nested' : ''}`}>
      <Avatar person={person} size={32} photo={person.id === 'me' ? state.profilePhoto : undefined} />
      <div>
        <strong>{person.name}</strong>
        <small> {comment.time}</small>
        <p>{comment.text}</p>
        {onReply ? (
          <button type="button" className="text-link" onClick={onReply}>
            Reply
          </button>
        ) : null}
      </div>
    </div>
  );
}
