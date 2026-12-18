import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App"; // adjust to wherever serverUrl lives
import { getToken } from "../features/auth";
import { toast } from "react-toastify";

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900";

const TECHNICAL_SKILLS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "Java",
  "C++",
  "SQL",
  "MongoDB",
  "HTML",
  "CSS",
  "Git",
  "Docker",
  "AWS",
  "Linux",
  "REST APIs",
  "Data Analysis",
  "Machine Learning",
]; 

const INTERESTS = [
  "Web Development",
  "AI & ML ",
  "App Development",
  "Freelanc jobs",
  "Rust",
  "Java Fullstack developer ",
  "Game Development",

];

const EDUCATION = [
  {
    key: "tenth",
    title: "10th",
    fields: [
      { name: "school", label: "School" },
      { name: "board", label: "Board" },
      { name: "percentage", label: "Percentage", type: "number" },
      { name: "year", label: "Year of passing", type: "number" },
    ],
  },
  {
    key: "twelth",
    title: "12th",
    fields: [
      { name: "school", label: "School / College" },
      { name: "board", label: "Board" },
      { name: "percentage", label: "Percentage", type: "number" },
      { name: "year", label: "Year of passing", type: "number" },
    ],
  },
  {
    key: "graduation",
    title: "Graduation",
    fields: [
      { name: "degree", label: "Degree" },
      { name: "college", label: "College / University" },
      { name: "percentage", label: "Percentage / CGPA", type: "number" },
      { name: "year", label: "Year of passing", type: "number" },
    ],
  },
];

const emptyEducation = () =>
  Object.fromEntries(
    EDUCATION.map((s) => [
      s.key,
      Object.fromEntries(s.fields.map((f) => [f.name, ""])),
    ])
  );

// Drop empty strings so blank inputs never overwrite saved data
const clean = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== ""));

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

export default function UpdateProfilePage() {
  const navigate = useNavigate();

  const [skills, setSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState(emptyEducation);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState("");
  const [interests, setInterests] = useState([]);
const [customInterest, setCustomInterest] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = getToken();
        const { data } = await axios.get(serverUrl + "/api/auth/me", {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const user = data.user;

        setSkills(Array.isArray(user.skills) ? user.skills : []);
        setInterests(
          Array.isArray(user.interests)
            ? user.interests
            : typeof user.interests === "string"
              ? user.interests.split(",").map((item) => item.trim()).filter(Boolean)
              : []
        );
        setExperience(
          user.experience !== undefined && user.experience !== null
            ? String(user.experience)
            : ""
        );

        setEducation((prev) => {
          const next = structuredClone(prev);
          EDUCATION.forEach(({ key }) => {
            const section = user.educationalQualification?.[key];
            if (!section) return;
            EDUCATION.find((item) => item.key === key).fields.forEach((field) => {
              let value = "";
              if (field.name === "school" || field.name === "college") {
                value = section.institution;
              } else if (field.name === "year") {
                value = section.yearOfPassing;
              } else {
                value = section[field.name];
              }
              next[key][field.name] =
                value !== undefined && value !== null ? String(value) : "";
            });
          });
          return next;
        });
      } catch (err) {
        setError(err.response?.data?.message || "Could not load your profile.");
      } finally {
        setLoadingProfile(false);
      }
    };

    loadProfile();
  }, []);

  const toggleSkill = (skill) => {
    setSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill]
    );
  };

  const addCustomSkill = () => {
    const skill = customSkill.trim();
    if (!skill) return;
    setSkills((current) =>
      current.some((item) => item.toLowerCase() === skill.toLowerCase())
        ? current
        : [...current, skill]
    );
    setCustomSkill("");
  };

  const toggleInterest = (interest) => {
  setInterests((prev) =>
    prev.includes(interest)
      ? prev.filter((i) => i !== interest)
      : [...prev, interest]
  );
};

const addCustomInterest = () => {
  const value = customInterest.trim();
  if (!value) return;
  // case-insensitive duplicate check
  const exists = interests.some((i) => i.toLowerCase() === value.toLowerCase());
  if (!exists) setInterests((prev) => [...prev, value]);
  setCustomInterest("");
};

  const handleEducationChange = (section, name, value) => {
    setEducation((prev) => ({
      ...prev,
      [section]: { ...prev[section], [name]: value },
    }));
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const educationalQualification = {};
    EDUCATION.forEach(({ key }) => {
      const filled = clean(education[key]);
      if (Object.keys(filled).length) educationalQualification[key] = filled;
    });

    const payload = {};
    if (skills.length) payload.skills = skills;
    else payload.skills = [];
    payload.interests = interests;
    if (experience.trim()) payload.experience = Number(experience);
    if (Object.keys(educationalQualification).length) {
      payload.educationalQualification = Object.fromEntries(
        Object.entries(educationalQualification).map(([key, section]) => {
          const normalized = { ...section };
          if (section.school) {
            normalized.institution = section.school;
            delete normalized.school;
          }
          if (section.college) {
            normalized.institution = section.college;
            delete normalized.college;
          }
          if (section.year !== undefined && section.year !== "") {
            normalized.yearOfPassing = Number(section.year);
            delete normalized.year;
          }
          if (section.percentage !== undefined && section.percentage !== "") {
            normalized.percentage = Number(section.percentage);
          }
          return [key, normalized];
        })
      );
    }

    try {
      const token = getToken();
      const { data } = await axios.put(serverUrl+"/api/auth/update-profile", payload, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const session = JSON.parse(localStorage.getItem("token"));
      if (session && data.user) {
        localStorage.setItem(
          "token",
          JSON.stringify({
            ...session,
            user: {
              ...session.user,
              name: data.user.name,
              email: data.user.email,
              isProfileComplete: data.user.isProfileComplete,
              skills: data.user.skills,
              experience: data.user.experience,
              interests: data.user.interests,
              educationalQualification: data.user.educationalQualification,
            },
          })
        );
      }
      navigate("/");
      toast.success("Profile updated")
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Could not update your profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-gray-900">Your profile</h1>
      <p className="mb-8 mt-1 text-sm text-muted">
        Review your details and update them to improve your career matches.
      </p>

      {loadingProfile && (
        <p className="mb-4 text-sm text-muted">Loading your profile...</p>
      )}

      <form onSubmit={updateProfile} className="flex flex-col gap-8">
        <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-gray-900">About you</h2>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-gray-700">Technical skills</span>
            <div className="flex flex-wrap gap-2">
              {TECHNICAL_SKILLS.map((skill) => {
                const selected = skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                      selected
                        ? "border-have bg-have text-white"
                        : "border-dashed border-gap bg-white text-gray-700 hover:border-gray-900"
                    }`}
                  >
                    {selected ? "✓ " : "+ "}
                    {skill}
                  </button>
                );
              })}
            </div>
            {skills.filter((skill) => !TECHNICAL_SKILLS.includes(skill)).length > 0 && (
              <div className="mt-1 flex flex-wrap gap-2">
                {skills
                  .filter((skill) => !TECHNICAL_SKILLS.includes(skill))
                  .map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className="rounded-full border border-have bg-have px-3.5 py-1.5 text-sm font-medium text-white"
                    >
                      ✓ {skill}
                    </button>
                  ))}
              </div>
            )}
            <div className="mt-2 flex gap-2">
              <input
                className={inputClass}
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomSkill();
                  }
                }}
                placeholder="Add another technical skill"
              />
              <button
                type="button"
                onClick={addCustomSkill}
                className="shrink-0 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Add
              </button>
            </div>
          </div>

        <div>
  <div className="flex flex-wrap gap-2">
    {INTERESTS.map((interest) => {
      const selected = interests.includes(interest);
      return (
        <button
          key={interest}
          type="button"
          onClick={() => toggleInterest(interest)}
          className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            selected
              ? "border-have bg-have text-white"
              : "border-dashed border-gap bg-white text-gray-700 hover:border-gray-900"
          }`}
        >
          {selected ? "✓ " : "+ "}
          {interest}
        </button>
      );
    })}
  </div>

  {interests.filter((i) => !INTERESTS.includes(i)).length > 0 && (
    <div className="mt-1 flex flex-wrap gap-2">
      {interests
        .filter((i) => !INTERESTS.includes(i))
        .map((interest) => (
          <button
            key={interest}
            type="button"
            onClick={() => toggleInterest(interest)}
            className="rounded-full border border-have bg-have px-3.5 py-1.5 text-sm font-medium text-white"
          >
            ✓ {interest}
          </button>
        ))}
    </div>
  )}

  <div className="mt-2 flex gap-2">
    <input
      className={inputClass}
      value={customInterest}
      onChange={(e) => setCustomInterest(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addCustomInterest();
        }
      }}
      placeholder="Add another interest"
    />
    <button
      type="button"
      onClick={addCustomInterest}
      className="shrink-0 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
    >
      Add
    </button>
  </div>
</div>

          <Field label="Experience (years)">
            <input
              type="number"
              min="0"
              step="0.5"
              className={inputClass}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="For example, 2"
            />
          </Field>
        </section>

        {EDUCATION.map((section) => (
          <section
            key={section.key}
            className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5"
          >
            <h2 className="text-base font-semibold text-gray-900">{section.title}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {section.fields.map((f) => (
                <Field key={f.name} label={f.label}>
                  <input
                    type={f.type || "text"}
                    className={inputClass}
                    value={education[section.key][f.name]}
                    onChange={(e) =>
                      handleEducationChange(section.key, f.name, e.target.value)
                    }
                  />
                </Field>
              ))}
            </div>
          </section>
        ))}

        {error && <p className="text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
