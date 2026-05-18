"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import Link from "next/link";
import { calculateFit } from "../lib/scoring";
import QuickProfileForm from "./QuickProfileForm";

export default function GradPilotHome({
  programs,
  defaultCandidate,
}: {
  programs: any[];
  defaultCandidate: any;
}) {
  const [candidate, setCandidate] = useState(defaultCandidate);

  useEffect(() => {
    const saved = localStorage.getItem("gradpilot_candidate_profile");
    if (saved) {
      setCandidate(JSON.parse(saved));
    }
  }, []);

  const scoredPrograms = programs
    .filter((program) => !program.exclude_from_mvp)
    .map((program) => ({
      ...program,
      fit: calculateFit(candidate, program),
    }))
    .sort((a, b) => b.fit.total - a.fit.total);

  const topPrograms = scoredPrograms.slice(0, 8);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <section className="mb-10 rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Evidence-based graduate program matching
          </p>
          <h1 className="mb-4 text-4xl font-bold tracking-tight">
            GradPilot
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-slate-600">
            GradPilot helps applicants understand program fit, application
            risks, and next actions. This MVP does not predict admission
            probability. It explains why a program may or may not fit your
            background.
          </p>
        </section>

        <QuickProfileForm
          defaultCandidate={candidate}
          onCandidateChange={setCandidate}
        />

        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Candidate</p>
            <h2 className="mt-1 text-xl font-semibold">
              {candidate.academic_profile.major}
              {candidate.academic_profile.minor
                ? ` + ${candidate.academic_profile.minor}`
                : ""}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Target roles:{" "}
              {candidate.goals_preferences.target_roles.slice(0, 2).join(", ")}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Academic Profile</p>
            <h2 className="mt-1 text-xl font-semibold">
              {candidate.academic_profile.percentage_average}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              GPA {candidate.academic_profile.gpa}/
              {candidate.academic_profile.gpa_scale}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Language</p>
            <h2 className="mt-1 text-xl font-semibold">
              IELTS {candidate.language_tests.ielts.overall}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              L {candidate.language_tests.ielts.listening} / R{" "}
              {candidate.language_tests.ielts.reading} / W{" "}
              {candidate.language_tests.ielts.writing} / S{" "}
              {candidate.language_tests.ielts.speaking}
            </p>
          </div>
        </section>

        <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Initial Direction Diagnosis
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {candidate.goals_preferences.target_directions
              .slice(0, 4)
              .map((direction: string) => (
                <div
                  key={direction}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <p className="font-semibold">{direction}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Direction selected from the current user profile. Program
                    recommendations are recalculated based on this input.
                  </p>
                </div>
              ))}
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold">Recommended Programs</h2>
              <p className="mt-1 text-slate-600">
                Ranked by rule-based fit score. This is not an admission
                prediction.
              </p>
            </div>
            <p className="text-sm text-slate-500">
              Showing top {topPrograms.length} of {scoredPrograms.length}
            </p>
          </div>

          <div className="grid gap-5">
            {topPrograms.map((program) => (
              <article
                key={program.id}
                className="rounded-3xl bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {program.country} · {program.city} · {program.duration}
                    </p>
                    <h3 className="mt-1 text-2xl font-bold">
                      {program.school}
                    </h3>
                    <p className="mt-1 text-lg font-semibold text-slate-700">
                      {program.program_name}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-100 px-5 py-4 text-center">
                    <p className="text-3xl font-bold">{program.fit.total}</p>
                    <p className="text-sm text-slate-600">Fit Score</p>
                    <p className="mt-1 text-sm font-semibold">
                      {program.fit.fitCategory}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-slate-700">{program.program_focus}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {program.category.map((tag: string) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-sm text-slate-500">School List Tier</p>
                    <p className="mt-1 font-semibold">
                      {program.fit.schoolListTier}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-sm text-slate-500">Experience Fit</p>
                    <p className="mt-1 font-semibold">
                      {program.fit.breakdown.experienceFit}/25
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-sm text-slate-500">Career Fit</p>
                    <p className="mt-1 font-semibold">
                      {program.fit.breakdown.careerFit}/20
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                  <p className="font-semibold">Main risk to verify</p>
                  <p className="mt-1">
                    {program.fit_logic?.risk_factors?.[0] ||
                      "Need official verification for detailed requirements."}
                  </p>
                </div>

                <Link
                  href={`/program/${program.id}`}
                  className="mt-5 mr-4 inline-block rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                >
                  View Fit Analysis
                </Link>

                <a
                  href={program.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-blue-700 hover:underline"
                >
                  Official program page →
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}