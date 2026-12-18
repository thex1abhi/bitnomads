import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUser, logout } from '../features/auth.js';

const ROLES = {
  'Data Analyst': ['SQL', 'Excel', 'Python', 'Statistics', 'Power BI', 'Communication'],
  'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'Testing'],
  'Cloud Engineer': ['Linux', 'Networking', 'AWS', 'Docker', 'Terraform', 'Python'],
  'UX Designer': ['Figma', 'User research', 'Prototyping', 'Visual design', 'Communication', 'HTML'],
};

const STEPS = [
  ['Tell us about you', 'Add your qualifications, interests, technical skills and work experience.'],
  ['Get matched', 'We rank career paths by how well your profile fits and how much demand there is.'],
  ['Find your gaps', 'Your skills are compared with live industry requirements for each role.'],
  ['Follow your roadmap', 'Courses, projects and milestones arrive in the order that closes your gaps fastest.'],
];

const FEATURES = [
  ['Career path recommendations', 'Suggestions weigh your strengths and interests against current openings, including emerging roles most students never hear about.', true],
  ['Skill gap analysis', 'See which skills you have, which are partly there, and which are missing for each role.', false],
  ['Learning resources', 'Every missing skill links to courses, practice projects and reading picked for your level.', false],
  ['Market demand insights', 'Track which skills are rising in job postings so you invest your time where hiring is growing.', true],
];

const ROADMAP = [
  ['Month 1–2', 'SQL and spreadsheets for analysis'],
  ['Month 3', 'Data cleaning with Python and pandas'],
  ['Month 4', 'Dashboards in Power BI or Tableau'],
  ['Month 5', 'Statistics and A/B testing basics'],
  ['Month 6', 'Portfolio project and interview practice'],
];

function AuthButton({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!user) {
    return (
      <Link to="/login" className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110">
        Login
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-sm font-semibold"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-32 truncate sm:block">{user.name}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 flex w-64 flex-col rounded-xl border border-line bg-white p-4 shadow-lg">
          <strong>{user.name}</strong>
          <span className="mb-3 break-all text-sm text-muted">{user.email}</span>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:bg-paper"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

function SkillCheck() {
  const [role, setRole] = useState('Data Analyst');
  const [owned, setOwned] = useState(['Python', 'Communication', 'Git', 'HTML']);

  const skills = ROLES[role];
  const missing = skills.filter((s) => !owned.includes(s));
  const pct = Math.round(((skills.length - missing.length) / skills.length) * 100);
  const title = pct === 100 ? 'You meet every core skill' : pct >= 60 ? 'Close to job-ready' : 'A few skills to build';

  const toggle = (s) => setOwned((o) => (o.includes(s) ? o.filter((x) => x !== s) : [...o, s]));

  return (
    <div id="try" className="rounded-2xl border border-line bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor="role" className="font-display text-lg font-bold">Target role</label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border border-line bg-paper px-3 py-2 text-sm font-medium"
        >
          {Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      <p className="mb-2 mt-4 text-sm text-muted">Tap the skills you already have.</p>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => toggle(s)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              owned.includes(s) ? 'border border-have bg-have text-white' : 'border border-dashed border-gap'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-4 border-t border-line pt-5">
        <div className="min-w-22 font-display text-5xl font-extrabold text-accent">{pct}%</div>
        <div className="flex flex-col">
          <strong>{title}</strong>
          <span className="text-sm text-muted">
            {missing.length ? `${missing.length} of ${skills.length} skills still missing` : 'Time to apply'}
          </span>
        </div>
      </div>

      <ul className="mt-4 grid gap-1.5">
        {missing.length ? (
          missing.map((s) => (
            <li key={s} className="flex justify-between gap-4 rounded-r-md border-l-[3px] border-gap bg-paper px-3 py-2 text-sm">
              <span>{s}</span>
              <em className="not-italic text-muted">Course and project suggested</em>
            </li>
          ))
        ) : (
          <li className="rounded-r-md border-l-[3px] border-have bg-paper px-3 py-2 text-sm">
            No gaps found. Explore senior roles next.
          </li>
        )}
      </ul>
    </div>
  );
}

export default function Home() {
  const [user, setUser] = useState(getUser);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  return (
    <div className="min-h-screen scroll-smooth">
      {/* Navbar */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper px-4 py-4 sm:px-10 lg:px-16">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">SkillScape</Link>
        <nav className="hidden gap-7 font-medium text-muted md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#features" className="hover:text-ink">Features</a>
          <a href="#roadmap" className="hover:text-ink">Roadmap</a>
        </nav>
        <AuthButton user={user} onLogout={handleLogout} />
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-10 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:px-16">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            See exactly what stands between you and your next role.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            SkillScape reads your education, skills and experience, compares them with what employers are hiring
            for, and turns the gaps into a learning plan you can follow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#try" className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-white hover:brightness-110">
              Try the skill check
            </a>
            <a href="#how" className="rounded-lg border border-line px-5 py-2.5 font-semibold hover:bg-white">
              See how it works
            </a>
          </div>
        </div>
        <SkillCheck />
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-14 sm:px-10 lg:px-16">
        <h2 className="mb-8 max-w-[24ch] font-display text-3xl font-bold tracking-tight sm:text-4xl">
          From where you are to where you want to be
        </h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-[3px] border-accent pt-4">
              <span className="font-display text-2xl font-extrabold text-accent">{i + 1}</span>
              <h3 className="mb-2 mt-1 font-display text-lg font-bold">{title}</h3>
              <p className="text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-10 lg:px-16">
        <h2 className="mb-8 max-w-[24ch] font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Built around your profile, not a generic list
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {FEATURES.map(([title, text, wide]) => (
            <article key={title} className={`rounded-xl border border-line bg-white p-6 ${wide ? 'lg:col-span-2' : ''}`}>
              <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
              <p className="text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="mx-auto max-w-6xl px-4 py-14 sm:px-10 lg:px-16">
        <h2 className="mb-8 max-w-[24ch] font-display text-3xl font-bold tracking-tight sm:text-4xl">
          A sample roadmap: Data Analyst in 6 months
        </h2>
        <div className="ml-2 border-l-2 border-line">
          {ROADMAP.map(([when, what]) => (
            <div key={when} className="relative grid gap-0 py-3 pl-7 sm:grid-cols-[8rem_1fr] sm:gap-4">
              <span className="absolute -left-[7px] top-5 h-3 w-3 rounded-full bg-accent" />
              <b>{when}</b>
              <span className="text-muted">{what}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-line bg-white px-4 py-16 text-center">
        <h2 className="mx-auto mb-3 max-w-[24ch] font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Start with your free skill report
        </h2>
        <p className="mb-6 text-muted">Create an account to save your profile and track progress on your roadmap.</p>
        {!user && (
          <Link to="/login" className="inline-block rounded-lg bg-accent px-5 py-2.5 font-semibold text-white hover:brightness-110">
            Create your account
          </Link>
        )}
      </section>

      <footer className="flex flex-wrap justify-between gap-2 px-4 py-6 text-sm text-muted sm:px-10 lg:px-16">
        <span>SkillScape</span>
        <span>AI career guidance and skill gap analysis</span>
      </footer>
    </div>
  );
}