"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState } from "react";

export default function AiProgramAnalysis({
  candidate,
  program,
  fit,
}: {
  candidate: any;
  program: any;
  fit: any;
}) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");

  async function handleAnalyze() {
    setLoading(true);
    setError("");
    setAnalysis(null);
    setRaw("");

    try {
      const response = await fetch("/api/analyze-program", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          candidate,
          program,
          score: fit,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "API request failed");
      }

      setAnalysis(data.analysis);
      setRaw(data.raw || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI-generated Fit Analysis</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            This analysis is generated from the candidate profile, structured
            program data, and rule-based score. It does not predict admission
            results.
          </p>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-fit rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Generating..." : "Generate AI Analysis"}
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">API Error</p>
          <p className="mt-1 whitespace-pre-wrap">{error}</p>
        </div>
      )}

      {analysis && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-semibold text-slate-500">
              Overall Summary
            </p>
            <h3 className="mt-2 text-xl font-bold">
              {analysis.overall_fit_summary?.one_sentence_summary}
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {analysis.overall_fit_summary?.reasoning}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold">Top Matching Points</h3>
              <div className="mt-4 space-y-3">
                {(analysis.top_matching_points || []).map(
                  (item: any, index: number) => (
                    <div key={index} className="rounded-xl bg-emerald-50 p-4">
                      <p className="font-semibold text-emerald-900">
                        {item.point}
                      </p>
                      <p className="mt-2 text-sm text-emerald-900">
                        Candidate: {item.candidate_evidence}
                      </p>
                      <p className="mt-1 text-sm text-emerald-900">
                        Program: {item.program_evidence}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold">Top Risk Points</h3>
              <div className="mt-4 space-y-3">
                {(analysis.top_risk_points || []).map(
                  (item: any, index: number) => (
                    <div key={index} className="rounded-xl bg-amber-50 p-4">
                      <p className="font-semibold text-amber-900">
                        {item.risk} · {item.risk_level}
                      </p>
                      <p className="mt-2 text-sm text-amber-900">
                        {item.why_it_matters}
                      </p>
                      <p className="mt-1 text-sm text-amber-900">
                        How to reduce: {item.how_to_reduce_risk}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-lg font-bold">Top Supporting Experiences</h3>
            <div className="mt-4 grid gap-3">
              {(analysis.top_supporting_experiences || []).map(
                (item: any, index: number) => (
                  <div key={index} className="rounded-xl bg-slate-50 p-4">
                    <p className="font-semibold">
                      {item.experience_title} · {item.contribution_level}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {item.why_it_supports_this_program}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      Application use: {item.how_to_use_in_application}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-lg font-bold">Gap Analysis</h3>
            <div className="mt-4 space-y-3">
              {(analysis.gap_analysis || []).map((item: any, index: number) => (
                <div key={index} className="rounded-xl bg-slate-50 p-4">
                  <p className="font-semibold">{item.gap_area}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {item.explanation}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    Suggested fix: {item.suggested_fix}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-lg font-bold">Why This Program Angle</h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {analysis.why_this_program_angle?.possible_application_story}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {analysis.why_this_program_angle?.experience_to_program_connection}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {analysis.why_this_program_angle?.career_goal_connection}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-lg font-bold">Next Best Actions</h3>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
              {(analysis.next_best_actions || []).map(
                (item: any, index: number) => (
                  <li key={index}>
                    <span className="font-semibold">{item.action}</span> —{" "}
                    {item.reason}
                  </li>
                )
              )}
            </ol>
          </div>

          <p className="text-xs text-slate-500">{analysis.disclaimer}</p>
        </div>
      )}

      {!analysis && raw && (
        <pre className="mt-6 overflow-auto rounded-2xl bg-slate-900 p-5 text-sm text-white">
          {raw}
        </pre>
      )}
    </section>
  );
}