import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App"; // adjust to wherever serverUrl lives
import { getToken } from "../features/auth";

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900";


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

const toList = (text) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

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

  const [skills, setSkills] = useState("");
  const [interest, setInterest] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState(emptyEducation);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    if (skills.trim()) payload.skills = toList(skills);
    if (interest.trim()) payload.interest = interest.trim();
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
      await axios.put(serverUrl+"/api/auth/update-profile", payload, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      navigate("/");
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Could not update your profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-gray-900">Complete your profile</h1>
      <p className="mb-8 mt-1 text-sm text-muted">
        Add your details so we can match you with the right opportunities.
      </p>

      <form onSubmit={updateProfile} className="flex flex-col gap-8">
        <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-gray-900">About you</h2>

          <Field label="Skills (comma separated)">
            <input
              className={inputClass}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, Node.js, MongoDB"
            />
          </Field>

          <Field label="Interests (comma separated)">
            <input
              className={inputClass}
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              placeholder="Web development, Data analysis"
            />
          </Field>

          <Field label="Experience">
            <textarea
              rows={3}
              className={inputClass}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Internships, projects, jobs"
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
