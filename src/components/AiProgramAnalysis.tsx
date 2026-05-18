"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useMemo, useState } from "react";
import { calculateFit } from "../lib/scoring";

function parseSupplementDetails(text: string) {
  const lower = text.toLowerCase();

  const averageMatch = text.match(
    /(?:均分|平均分|百分制|average)\s*[:：]?\s*(\d{2}(?:\.\d+)?)/i
  );

  const gpaMatch = text.match(
    /(?:gpa|绩点)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsOverallMatch = text.match(
    /(?:ielts|雅思|overall|总分)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsListeningMatch = text.match(
    /(?:listening|听力|(?:^|[\s,，/（(])L)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsReadingMatch = text.match(
    /(?:reading|阅读|(?:^|[\s,，/（(])R)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsWritingMatch = text.match(
    /(?:writing|写作|(?:^|[\s,，/（(])W)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsSpeakingMatch = text.match(
    /(?:speaking|口语|(?:^|[\s,，/（(])S)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const greTotalMatch = text.match(/(?:gre)\s*[:：]?\s*(\d{3})/i);
  const greQuantMatch = text.match(/(?:quant|数学|q)\s*[:：]?\s*(\d{2,3})/i);
  const greVerbalMatch = text.match(/(?:verbal|语文|v)\s*[:：]?\s*(\d{2,3})/i);
  const greWritingMatch = text.match(/(?:awa|aw)\s*[:：]?\s*(\d(?:\.\d+)?)/i);

  const courseSignals = [
    {
      keyword: ["python", "编程"],
      course_name: "Python Programming",
      category: "Programming",
    },
    {
      keyword: ["statistics", "统计", "概率"],
      course_name: "Probability and Statistics",
      category: "Quantitative",
    },
    {
      keyword: ["linear algebra", "线性代数"],
      course_name: "Linear Algebra",
      category: "Quantitative",
    },
    {
      keyword: ["calculus", "微积分"],
      course_name: "Calculus",
      category: "Quantitative",
    },
    {
      keyword: ["database", "数据库", "sql"],
      course_name: "Database / SQL",
      category: "Computer Science",
    },
    {
      keyword: ["machine learning", "机器学习"],
      course_name: "Machine Learning",
      category: "AI / Machine Learning",
    },
    {
      keyword: ["nlp", "自然语言处理", "文本挖掘"],
      course_name: "NLP / Text Mining",
      category: "NLP / Data Analytics",
    },
    {
      keyword: ["finance", "金融", "fintech"],
      course_name: "Finance-related Coursework",
      category: "Finance / FinTech",
    },
    {
      keyword: ["econometrics", "计量"],
      course_name: "Econometrics",
      category: "Quantitative / Economics",
    },
  ];

  const detectedCourses = courseSignals
    .filter((item) =>
      item.keyword.some((keyword) => lower.includes(keyword.toLowerCase()))
    )
    .map((item) => ({
      course_name: item.course_name,
      category: item.category,
      grade: "User provided in refinement",
    }));

  const detectedExperienceTypes: string[] = [];

  if (/实习|internship|intern/i.test(text)) {
    detectedExperienceTypes.push("Internship");
  }

  if (/科研|论文|research|paper|publication|报告/i.test(text)) {
    detectedExperienceTypes.push("Research");
  }

  if (/竞赛|比赛|competition|hackathon|商赛/i.test(text)) {
    detectedExperienceTypes.push("Competition");
  }

  if (/项目|project|作品集|demo|网站|web app|app/i.test(text)) {
    detectedExperienceTypes.push("Project Portfolio");
  }

  if (/数据|data|python|sql|机器学习|ai|agent|模型|dashboard/i.test(text)) {
    detectedExperienceTypes.push("Tech Data AI Project");
  }

  if (/金融|finance|fintech|商业分析|business/i.test(text)) {
    detectedExperienceTypes.push("Finance Business Project");
  }

  const outputSignals: string[] = [];

  if (/demo|网站|web app|app|原型|prototype/i.test(text)) {
    outputSignals.push("Demo / Product prototype");
  }

  if (/github|code|代码|repo/i.test(text)) {
    outputSignals.push("Code / GitHub");
  }

  if (/报告|report|paper|论文/i.test(text)) {
    outputSignals.push("Report / Paper");
  }

  if (/用户|user|pv|uv|留存|转化|数据|dashboard/i.test(text)) {
    outputSignals.push("User data / Behavioral data");
  }

  if (/奖|获奖|competition|竞赛|一等奖|二等奖|finalist/i.test(text)) {
    outputSignals.push("Award / Competition result");
  }

  return {
    raw_text: text,
    academic: {
      percentage_average: averageMatch?.[1] ? `${averageMatch[1]}/100` : null,
      gpa: gpaMatch?.[1] || null,
    },
    language: {
      ielts_overall: ieltsOverallMatch?.[1] || null,
      listening: ieltsListeningMatch?.[1] || null,
      reading: ieltsReadingMatch?.[1] || null,
      writing: ieltsWritingMatch?.[1] || null,
      speaking: ieltsSpeakingMatch?.[1] || null,
    },
    tests: {
      gre_total: greTotalMatch?.[1] || null,
      gre_quant: greQuantMatch?.[1] || null,
      gre_verbal: greVerbalMatch?.[1] || null,
      gre_writing: greWritingMatch?.[1] || null,
    },
    detected_courses: detectedCourses,
    detected_experience_types: Array.from(new Set(detectedExperienceTypes)),
    output_signals: Array.from(new Set(outputSignals)),
  };
}

function inferExperienceFromSupplement(text: string, details: any) {
  const lower = text.toLowerCase();

  const domainTags: string[] = [];
  const skills: string[] = [];

  if (
    lower.includes("ai") ||
    lower.includes("agent") ||
    lower.includes("prompt") ||
    lower.includes("模型")
  ) {
    domainTags.push("AI Product", "Information Systems", "Technology Management");
    skills.push("AI Application", "Prompt Design", "Workflow Design");
  }

  if (
    lower.includes("data") ||
    lower.includes("数据") ||
    lower.includes("python") ||
    lower.includes("sql") ||
    lower.includes("dashboard")
  ) {
    domainTags.push("Business Analytics", "Data Product", "Data Science");
    skills.push("Data Analysis", "Python", "SQL");
  }

  if (
    lower.includes("finance") ||
    lower.includes("金融") ||
    lower.includes("fintech")
  ) {
    domainTags.push("FinTech", "Digital Finance", "Computational Finance");
    skills.push("Financial Analysis", "Financial Data Analysis");
  }

  if (
    lower.includes("user") ||
    lower.includes("用户") ||
    lower.includes("product") ||
    lower.includes("产品")
  ) {
    domainTags.push("HCI", "AI Product", "Data Product");
    skills.push("Product Design", "User Research", "User Behavior Analysis");
  }

  if (
    lower.includes("research") ||
    lower.includes("科研") ||
    lower.includes("论文") ||
    lower.includes("paper")
  ) {
    domainTags.push("Research", "Tech Policy", "Information Systems");
    skills.push("Research", "Literature Review", "Analytical Writing");
  }

  if (
    lower.includes("competition") ||
    lower.includes("竞赛") ||
    lower.includes("比赛")
  ) {
    domainTags.push("Business Analytics", "Technology Management");
    skills.push("Presentation", "Problem Solving", "Project Execution");
  }

  const finalDomainTags = Array.from(new Set(domainTags));
  const finalSkills = Array.from(new Set(skills));

  return {
    id: `refinement_exp_${Date.now()}`,
    type: "report_driven_refinement",
    title: "Supplemented Evidence from Report Refinement",
    organization: "User Input",
    duration_months: "Need user input",
    role: "Need user input",
    description: text,
    skills: finalSkills.length > 0 ? finalSkills : ["User-provided evidence"],
    domain_tags:
      finalDomainTags.length > 0
        ? finalDomainTags
        : details.detected_experience_types,
    evidence:
      details.output_signals.length > 0
        ? details.output_signals
        : ["User-provided description"],
    impact: {},
    application_value:
      "This information was added after reading the AI report and will be used to recalculate fit and regenerate the analysis.",
  };
}

function mergeSupplementIntoCandidate(candidate: any, supplementText: string) {
  const details = parseSupplementDetails(supplementText);
  const updated = JSON.parse(JSON.stringify(candidate || {}));

  updated.academic_profile = updated.academic_profile || {};
  updated.language_tests = updated.language_tests || {};
  updated.language_tests.ielts = updated.language_tests.ielts || {};
  updated.language_tests.gre_gmat = updated.language_tests.gre_gmat || {};
  updated.application_details = updated.application_details || {};
  updated.experiences = Array.isArray(updated.experiences)
    ? updated.experiences
    : [];

  if (details.academic.percentage_average) {
    updated.academic_profile.percentage_average =
      details.academic.percentage_average;
  }

  if (details.academic.gpa) {
    updated.academic_profile.gpa = details.academic.gpa;
    updated.academic_profile.gpa_scale = "4.0";
  }

  if (details.detected_courses.length > 0) {
    updated.academic_profile.relevant_courses = [
      ...(updated.academic_profile.relevant_courses || []),
      ...details.detected_courses,
    ];
  }

  if (
    details.language.ielts_overall ||
    details.language.listening ||
    details.language.reading ||
    details.language.writing ||
    details.language.speaking
  ) {
    updated.language_tests.ielts.taken = true;

    updated.language_tests.ielts.overall =
      details.language.ielts_overall ||
      updated.language_tests.ielts.overall ||
      "";

    updated.language_tests.ielts.listening =
      details.language.listening ||
      updated.language_tests.ielts.listening ||
      "";

    updated.language_tests.ielts.reading =
      details.language.reading ||
      updated.language_tests.ielts.reading ||
      "";

    updated.language_tests.ielts.writing =
      details.language.writing ||
      updated.language_tests.ielts.writing ||
      "";

    updated.language_tests.ielts.speaking =
      details.language.speaking ||
      updated.language_tests.ielts.speaking ||
      "";
  }

  if (details.tests.gre_total) {
    updated.language_tests.gre_gmat.status = `GRE taken: ${details.tests.gre_total}`;
    updated.language_tests.gre_gmat.total = details.tests.gre_total;
    updated.language_tests.gre_gmat.quant = details.tests.gre_quant || "";
    updated.language_tests.gre_gmat.verbal = details.tests.gre_verbal || "";
    updated.language_tests.gre_gmat.writing = details.tests.gre_writing || "";
  }

  if (
    supplementText.trim() ||
    details.detected_experience_types.length > 0 ||
    details.output_signals.length > 0
  ) {
    updated.experiences.push(inferExperienceFromSupplement(supplementText, details));
  }

  updated.experience_text = [updated.experience_text, supplementText]
    .filter(Boolean)
    .join("\n\n");

  updated.application_details.report_refinement_supplements = [
    ...(updated.application_details.report_refinement_supplements || []),
    {
      text: supplementText,
      parsed: details,
      created_at: new Date().toISOString(),
    },
  ];

  updated.application_details.evidence_checker = {
    detected_courses: details.detected_courses,
    detected_experience_types: details.detected_experience_types,
    output_signals: details.output_signals,
    has_academic_score: Boolean(
      updated.academic_profile.percentage_average ||
        updated.academic_profile.gpa
    ),
    has_language_subscores: Boolean(
      updated.language_tests.ielts?.listening &&
        updated.language_tests.ielts?.reading &&
        updated.language_tests.ielts?.writing &&
        updated.language_tests.ielts?.speaking
    ),
    has_test_score: Boolean(updated.language_tests.gre_gmat?.total),
  };

  return {
    updatedCandidate: updated,
    parsedDetails: details,
  };
}

function buildCandidateSignature(candidate: any, fit: any) {
  return [
    candidate.academic_profile?.major,
    candidate.academic_profile?.percentage_average,
    candidate.academic_profile?.gpa,
    candidate.language_tests?.ielts?.overall,
    candidate.language_tests?.ielts?.writing,
    candidate.language_tests?.gre_gmat?.total,
    candidate.goals_preferences?.target_directions?.join("-"),
    candidate.experiences?.length,
    candidate.application_details?.report_refinement_supplements?.length,
    fit.total,
  ]
    .filter(Boolean)
    .join("_")
    .replace(/[^a-zA-Z0-9_-]/g, "");
}

export default function AiProgramAnalysis({
  candidate,
  program,
  fit,
  onCandidateUpdate,
}: {
  candidate: any;
  program: any;
  fit: any;
  onCandidateUpdate?: (candidate: any) => void;
}) {
  const [currentCandidate, setCurrentCandidate] = useState(candidate);
  const [currentFit, setCurrentFit] = useState(fit);

  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");

  const [supplementText, setSupplementText] = useState("");
  const [lastParsedDetails, setLastParsedDetails] = useState<any>(null);
  const [refinementMessage, setRefinementMessage] = useState("");

  useEffect(() => {
    setCurrentCandidate(candidate);
    setCurrentFit(fit);
  }, [candidate, fit]);

  const previewDetails = useMemo(() => {
    if (!supplementText.trim()) return null;
    return parseSupplementDetails(supplementText);
  }, [supplementText]);

  async function handleAnalyze() {
    setLoading(true);
    setError("");
    setAnalysis(null);
    setRaw("");

    const candidateSignature = buildCandidateSignature(
      currentCandidate,
      currentFit
    );

    const cacheKey = `gradpilot_ai_analysis_${program.id}_${candidateSignature}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      const cachedData = JSON.parse(cached);
      setAnalysis(cachedData.analysis);
      setRaw(cachedData.raw || "");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/analyze-program", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          candidate: currentCandidate,
          program,
          score: currentFit,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "API request failed");
      }

      setAnalysis(data.analysis);
      setRaw(data.raw || "");

      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          analysis: data.analysis,
          raw: data.raw || "",
        })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  function handleApplySupplement() {
    const text = supplementText.trim();

    if (!text) {
      setRefinementMessage("Please add supplement information first.");
      return;
    }

    const previousScore = currentFit.total;

    const { updatedCandidate, parsedDetails } = mergeSupplementIntoCandidate(
      currentCandidate,
      text
    );

    const updatedFit = calculateFit(updatedCandidate, program);

    localStorage.setItem(
      "gradpilot_candidate_profile",
      JSON.stringify(updatedCandidate)
    );

    setCurrentCandidate(updatedCandidate);
    setCurrentFit(updatedFit);
    onCandidateUpdate?.(updatedCandidate);

    setLastParsedDetails(parsedDetails);
    setSupplementText("");
    setAnalysis(null);
    setRaw("");
    setError("");

    setRefinementMessage(
      `Profile updated. Fit Score changed from ${previousScore} to ${updatedFit.total}. You can regenerate the AI analysis.`
    );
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

        <div className="flex flex-col items-start gap-3 md:items-end">
          <div className="rounded-2xl bg-slate-100 px-5 py-3 text-center">
            <p className="text-3xl font-bold">{currentFit.total}</p>
            <p className="text-sm text-slate-600">Current Fit Score</p>
            <p className="text-sm font-semibold">{currentFit.fitCategory}</p>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-fit rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Generating..."
              : analysis
                ? "Regenerate AI Analysis"
                : "Generate AI Analysis"}
          </button>
        </div>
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

      <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Evidence Checker
        </p>
        <h3 className="mt-1 text-xl font-bold">
          Improve this analysis with extra evidence
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          If the report mentions missing IELTS subscores, GRE/GMAT,
          quantitative courses, internship, research, project output, or
          evidence, add the information here. GradPilot will update your
          profile, re-score this program, and let you regenerate the AI report.
        </p>

        <textarea
          value={supplementText}
          onChange={(event) => setSupplementText(event.target.value)}
          rows={5}
          className="mt-4 w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm outline-none focus:border-slate-500"
          placeholder="Example: IELTS 7.5, L8/R8.5/W6.5/S6.5; GRE 325 Q168; I took Python, statistics, SQL and machine learning; I built an AI Agent demo with user data and a project report."
        />

        {previewDetails && (
          <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-700">
            <p className="font-semibold">Evidence Checker Preview</p>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div>
                <p className="font-semibold text-slate-500">Academic</p>
                <p>
                  Average:{" "}
                  {previewDetails.academic.percentage_average || "Not detected"}
                </p>
                <p>GPA: {previewDetails.academic.gpa || "Not detected"}</p>
              </div>

              <div>
                <p className="font-semibold text-slate-500">Language / Test</p>
                <p>
                  IELTS:{" "}
                  {[
                    previewDetails.language.ielts_overall,
                    previewDetails.language.listening &&
                      `L${previewDetails.language.listening}`,
                    previewDetails.language.reading &&
                      `R${previewDetails.language.reading}`,
                    previewDetails.language.writing &&
                      `W${previewDetails.language.writing}`,
                    previewDetails.language.speaking &&
                      `S${previewDetails.language.speaking}`,
                  ]
                    .filter(Boolean)
                    .join(" / ") || "Not detected"}
                </p>
                <p>
                  GRE:{" "}
                  {previewDetails.tests.gre_total
                    ? `${previewDetails.tests.gre_total} ${
                        previewDetails.tests.gre_quant
                          ? `Q${previewDetails.tests.gre_quant}`
                          : ""
                      }`
                    : "Not detected"}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <p className="font-semibold text-slate-500">Detected courses</p>
              <p>
                {previewDetails.detected_courses
                  .map((item: any) => item.course_name)
                  .join(", ") || "Not detected"}
              </p>
            </div>

            <div className="mt-3">
              <p className="font-semibold text-slate-500">
                Detected evidence output
              </p>
              <p>
                {previewDetails.output_signals.join(", ") || "Not detected"}
              </p>
            </div>
          </div>
        )}

        {lastParsedDetails && (
          <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <p className="font-semibold">Last update applied</p>
            <p className="mt-1">
              GradPilot updated your candidate profile with the latest
              supplement and recalculated the fit score.
            </p>
          </div>
        )}

        {refinementMessage && (
          <div className="mt-4 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">
            {refinementMessage}
          </div>
        )}

        <button
          onClick={handleApplySupplement}
          className="mt-5 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
        >
          Update Profile & Re-score
        </button>
      </div>
    </section>
  );
}