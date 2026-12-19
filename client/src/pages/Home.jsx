import {  useState } from 'react';
import { getUser} from '../features/auth.js';
import { Link } from 'react-router-dom';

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



const TRENDING_JOBS = [
  {
    title: 'AI / ML Engineer',
    sector: 'IT',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
    skills: ['Python', 'Machine Learning', 'SQL', 'Deep Learning'],
    experience: '0-3 years',
    qualification: 'BE/BTech, MSc, or related',
    salary: '₹6-18 LPA',
  },
  {
    title: 'Cybersecurity Analyst',
    sector: 'IT',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&q=80',
    skills: ['Network Security', 'Linux', 'Ethical Hacking', 'SIEM'],
    experience: '0-4 years',
    qualification: 'BTech, BCA, or cybersecurity diploma',
    salary: '₹5-14 LPA',
  },
  {
    title: 'Cloud Engineer',
    sector: 'IT',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    skills: ['AWS / Azure', 'Docker', 'Kubernetes', 'Linux'],
    experience: '1-4 years',
    qualification: 'BTech, BSc, or cloud certification',
    salary: '₹7-20 LPA',
  },
  {
    title: 'Financial Analyst',
    sector: 'Commerce',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
    skills: ['Financial Modelling', 'Excel', 'Accounting', 'Power BI'],
    experience: '0-3 years',
    qualification: 'BCom, BBA, MBA Finance, or CFA',
    salary: '₹4-10 LPA',
  },
  {
    title: 'Digital Marketing Specialist',
    sector: 'Commerce',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    skills: ['SEO', 'Content Marketing', 'Analytics', 'Paid Ads'],
    experience: '0-3 years',
    qualification: 'BCom, BBA, MBA, or marketing diploma',
    salary: '₹3-8 LPA',
  },
  {
    title: 'E-commerce Manager',
    sector: 'Commerce',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80',
    skills: ['Marketplace Operations', 'CRM', 'Product Listing', 'Data Analysis'],
    experience: '1-5 years',
    qualification: 'BCom, BBA, or MBA in Marketing',
    salary: '₹5-12 LPA',
  },
];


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
      <div className="flex min-h-14 content-start flex-wrap gap-2">
        {skills.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => toggle(s)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${owned.includes(s) ? 'border border-have bg-have text-white' : 'border border-dashed border-gap'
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

      <ul className="mt-4 grid min-h-40 content-start gap-1.5">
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

  return (
    <div className="min-h-screen scroll-smooth">
      
     

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-start gap-12 px-4 py-12 sm:px-10 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:px-16">
        <div className="pt-1">
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            See exactly what stands between you and your next role.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            SkillScape reads your education, skills and experience, compares them with what employers are hiring
            for, and turns the gaps into a learning plan you can follow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
            to="/chat"
            className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-white hover:brightness-110">
             Analyze your Resume
            </Link>
            <Link to="/chat" className="rounded-lg border text-black border-line px-5 py-2.5 font-semibold bg-gray-300 hover:bg-gray-200 " >
             Chat with Assistant
            </Link>
          </div>
        </div>
        <SkillCheck />
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-10 lg:px-16">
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

      <section id="trendingjobs" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14 sm:px-10 lg:px-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-wider text-accent">Trending now</p>
            <h2 className="max-w-[24ch] font-display text-3xl font-bold tracking-tight sm:text-4xl">
              In-demand jobs in IT and Commerce
            </h2>
          </div>
          <Link to="/chat" className="text-sm font-semibold text-accent hover:underline">
            Find jobs matched to your profile →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TRENDING_JOBS.map((job) => (
            <article
              key={job.title}
              className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-44">
                <img
                  src={job.image}
                  alt={job.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-accent shadow">
                  {job.sector}
                </span>
              </div>

              <div className="p-5">
                <h3 className="font-display text-xl font-bold text-ink">{job.title}</h3>

                <div className="mt-4 flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-medium text-muted"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <dl className="mt-5 grid gap-3 border-t border-line pt-4 text-sm">
                  <div>
                    <dt className="font-semibold text-ink">Experience</dt>
                    <dd className="mt-0.5 text-muted">{job.experience}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">Qualification</dt>
                    <dd className="mt-0.5 text-muted">{job.qualification}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">Expected salary</dt>
                    <dd className="mt-0.5 font-bold text-have">{job.salary}</dd>
                  </div>
                </dl>
              </div>
            </article>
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
      <footer className="bg-[#101a22] py-[20px] text-[#dbe4ea]">
        <div className="  mx-auto  w-[92%] max-w-[1120px]">
          <div className="flex items-center gap-4 ">
            <img src="./favicon.png " alt="footer-png" className='w-14 h-14 object-cover ' />
            <b>SkillScape</b>
          </div>
          <div className="flex items-center justify-between">

            <p className="text-[#a9b7c1]">AI career guidance & analysis</p>
            <small className="text-[#a9b7c1]">© 2026 SkillScape. All rights reserved.</small>
          </div>
        </div>

      </footer>

    </div>
  );
}