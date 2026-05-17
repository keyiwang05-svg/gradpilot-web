/* eslint-disable @typescript-eslint/no-explicit-any */

import Link from "next/link";
import { notFound } from "next/navigation";
import programs from "../../../src/data/programs.json";
import candidate from "../../../src/data/sampleCandidate.json";
import { calculateFit } from "../../../src/lib/scoring";
import AiProgramAnalysis from "../../../src/components/AiProgramAnalysis";

export function generateStaticParams() {
  return (programs as any[])
    .filter((program) => !program.exclude_from_mvp)
    .map((program) => ({
      id: program.id,
    }));
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const program = (programs as any[]).find((item) => item.id === id);

  if (!program || program.exclude_from_mvp) {
    notFound();
  }

  const fit = calculateFit(candidate as any, program);

  const supportingExperiences = (candidate as any).experiences
    .map((exp: any) => {
      const expText = [
        ...(exp.domain_tags || []),
        ...(exp.skills || []),
        exp.title,
        exp.description,
      ]
        .join(" ")
        .toLowerCase();

      const programText = [
        ...(program.category || []),
        ...(program.core_keywords || []),
        ...(program.fit_logic?.strong_supporting_experiences || []),
      ]
        .join(" ")
        .toLowerCase();

      const overlap = [
        ...(exp.domain_tags || []),
        ...(exp.skills || []),
      ].filter((tag: string) => programText.includes(tag.toLowerCase()));

      return {
        ...exp,
        contribution:
          overlap.length >= 3 ? "Strong" : overlap.length >= 1 ? "Medium" : "Weak",
        overlap,
        isRelevant: overlap.length > 0 || programText.includes(expText),
      };
    })
    .filter((exp: any) => exp.contribution !== "Weak")
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-6 inline-block text-sm font-semibold text-blue-700 hover:underline"
        >
          ← Back to program list
        </Link>

        <section className="mb-8 rounded-3xl bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Program Fit Analysis
              </p>
              <h1 className="text-4xl font-bold tracking-tight">
                {program.school}
              </h1>
              <p className="mt-2 text-2xl font-semibold text-slate-700">
                {program.program_name}
              </p>
              <p className="mt-3 text-slate-600">
                {program.country} · {program.city} · {program.duration}
              </p>
            </div>

            <div className="rounded-3xl bg-slate-100 px-8 py-6 text-center">
              <p className="text-5xl font-bold">{fit.total}</p>
              <p className="mt-1 text-sm text-slate-600">Fit Score</p>
              <p className="mt-2 rounded-full bg-white px-4 py-1 text-sm font-semibold">
                {fit.fitCategory}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Tier: {fit.schoolListTier}
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-4xl text-lg leading-8 text-slate-700">
            {program.program_focus}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {program.category.map((tag: string) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        <section className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Academic Fit</p>
            <p className="mt-2 text-3xl font-bold">
              {fit.breakdown.academicFit}/20
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Based on major, minor, relevant courses, GPA/average, and project
              prerequisites.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Language & Test Fit</p>
            <p className="mt-2 text-3xl font-bold">
              {fit.breakdown.languageFit}/15
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Checks IELTS overall, subscores, GRE/GMAT status, and whether
              official requirements need verification.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Experience Fit</p>
            <p className="mt-2 text-3xl font-bold">
              {fit.breakdown.experienceFit}/25
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Measures how strongly the candidate projects, coursework, and
              skills support this program direction.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Career Fit</p>
            <p className="mt-2 text-3xl font-bold">
              {fit.breakdown.careerFit}/20
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Compares the program target roles with the candidate career goals.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Preference Fit</p>
            <p className="mt-2 text-3xl font-bold">
              {fit.breakdown.preferenceFit}/10
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Considers region preference, program style, and general fit with
              the applicant planning direction.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Readiness Fit</p>
            <p className="mt-2 text-3xl font-bold">
              {fit.breakdown.readinessFit}/10
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Checks whether CV, SOP, recommendation letters, portfolio, and
              school list are currently ready.
            </p>
          </div>
        </section>

        <section className="mb-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold">Why it may fit</h2>
            <ul className="mt-4 space-y-3">
              {(program.fit_logic?.best_for || []).slice(0, 4).map(
                (item: string) => (
                  <li key={item} className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold">Main risks</h2>
            <ul className="mt-4 space-y-3">
              {(program.fit_logic?.risk_factors || []).slice(0, 4).map(
                (item: string) => (
                  <li key={item} className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>
        </section>

        <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">Top Supporting Experiences</h2>

          {supportingExperiences.length > 0 ? (
            <div className="mt-5 grid gap-4">
              {supportingExperiences.map((exp: any) => (
                <div
                  key={exp.id}
                  className="rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="text-lg font-bold">{exp.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {exp.type} · {exp.role}
                      </p>
                    </div>
                    <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold">
                      {exp.contribution} contribution
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-700">
                    {exp.application_value}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(exp.domain_tags || []).slice(0, 6).map((tag: string) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-slate-600">
              No strong supporting experience detected from the current demo
              profile. This may need more user input.
            </p>
          )}
        </section>
<AiProgramAnalysis
  candidate={candidate}
  program={program}
  fit={fit}
/>
        <section className="mb-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold">Requirements to verify</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <p>
                <span className="font-semibold">GPA:</span>{" "}
                {program.requirements?.gpa || "Need official verification"}
              </p>
              <p>
                <span className="font-semibold">Language:</span>{" "}
                {program.requirements?.language || "Need official verification"}
              </p>
              <p>
                <span className="font-semibold">IELTS:</span>{" "}
                {program.requirements?.ielts_min || "Need official verification"}
              </p>
              <p>
                <span className="font-semibold">GRE / GMAT:</span>{" "}
                {program.requirements?.gre_gmat || "Need official verification"}
              </p>
              <p>
                <span className="font-semibold">Deadline:</span>{" "}
                {program.requirements?.deadline || "Need official verification"}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold">Next best actions</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-700">
              <li>Verify language, GRE/GMAT, and deadline requirements on the official website.</li>
              <li>Decide whether this program supports the main application story.</li>
              <li>Strengthen the project evidence most relevant to this program direction.</li>
              <li>Prepare a short “Why this program” note before adding it to the final school list.</li>
            </ol>
          </div>
        </section>

        <section className="rounded-3xl bg-slate-900 p-6 text-white">
          <h2 className="text-xl font-bold">Important boundary</h2>
          <p className="mt-3 leading-7 text-slate-200">
            This page explains program fit based on a demo candidate profile,
            structured program data, and a rule-based scoring model. It does not
            predict admission probability. Final requirements should always be
            verified through the official program website.
          </p>

          <a
            href={program.official_url}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900"
          >
            Open official program page
          </a>
        </section>
      </div>
    </main>
  );
}