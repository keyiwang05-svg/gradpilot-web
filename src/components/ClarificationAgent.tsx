"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import { calculateFit } from "../lib/scoring";
import AiProgramAnalysis from "./AiProgramAnalysis";

type ClarificationQuestion = {
  id: string;
  category: string;
  priority: "High" | "Medium";
  question: string;
  why_it_matters: string;
  placeholder: string;
};

function textOf(value: any): string {
  if (!value) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(textOf).join(" ");
  if (typeof value === "object") return Object.values(value).map(textOf).join(" ");
  return "";
}

function parseNumber(value: any): number | null {
  const match = String(value ?? "").match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function parseIeltsFromAnswer(answer: string) {
  const overallMatch = answer.match(
    /(?:ielts|雅思)?\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const listeningMatch = answer.match(
    /(?:listening|听力|(?:^|[\s,，/（(])L)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const readingMatch = answer.match(
    /(?:reading|阅读|(?:^|[\s,，/（(])R)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const writingMatch = answer.match(
    /(?:writing|写作|(?:^|[\s,，/（(])W)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const speakingMatch = answer.match(
    /(?:speaking|口语|(?:^|[\s,，/（(])S)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  return {
    overall: overallMatch?.[1] || "",
    listening: listeningMatch?.[1] || "",
    reading: readingMatch?.[1] || "",
    writing: writingMatch?.[1] || "",
    speaking: speakingMatch?.[1] || "",
  };
}

function detectClarificationQuestions(
  candidate: any,
  program: any,
  fit: any
): ClarificationQuestion[] {
  const questions: ClarificationQuestion[] = [];

  const candidateText = textOf(candidate).toLowerCase();
  const programText = textOf(program).toLowerCase();

  const avg = parseNumber(candidate.academic_profile?.percentage_average);
  const gpa = parseNumber(candidate.academic_profile?.gpa);

  const ielts = candidate.language_tests?.ielts || {};
  const gre = candidate.language_tests?.gre_gmat || {};

  const hasQuantCourse =
    candidateText.includes("statistics") ||
    candidateText.includes("统计") ||
    candidateText.includes("python") ||
    candidateText.includes("sql") ||
    candidateText.includes("database") ||
    candidateText.includes("数据库") ||
    candidateText.includes("machine learning") ||
    candidateText.includes("机器学习") ||
    candidateText.includes("linear algebra") ||
    candidateText.includes("线性代数") ||
    candidateText.includes("calculus") ||
    candidateText.includes("微积分");

  const isQuantHeavyProgram =
    programText.includes("business analytics") ||
    programText.includes("data") ||
    programText.includes("computational finance") ||
    programText.includes("financial technology") ||
    programText.includes("fintech") ||
    programText.includes("machine learning") ||
    programText.includes("statistics");

  const hasEvidence =
    candidateText.includes("demo") ||
    candidateText.includes("report") ||
    candidateText.includes("dashboard") ||
    candidateText.includes("code") ||
    candidateText.includes("user") ||
    candidateText.includes("data") ||
    candidateText.includes("用户") ||
    candidateText.includes("数据") ||
    candidateText.includes("报告") ||
    candidateText.includes("作品集");

  if (!avg && !gpa) {
    questions.push({
      id: "academic_score",
      category: "Academic Background",
      priority: "High",
      question: "你的具体均分或 GPA 是多少？",
      why_it_matters:
        "很多项目会用均分、GPA 或等级制判断学术门槛。只有区间信息时，评分会比较粗。",
      placeholder: "例如：均分 88，GPA 3.65/4.0，或专业排名前 15%",
    });
  }

const hasIeltsOverall = Boolean(ielts.overall);
const hasIeltsSubscores = Boolean(
  ielts.listening && ielts.reading && ielts.writing && ielts.speaking
);

if (!hasIeltsOverall || !hasIeltsSubscores) {
  questions.push({
    id: "ielts_subscores",
    category: "Language Requirement",
    priority: "High",
    question: "你的雅思总分和小分是多少？",
    why_it_matters:
      "部分项目不仅看总分，也会卡 Writing / Speaking 小分。缺少小分会影响语言风险判断。",
    placeholder: "例如：IELTS 7.0，L7.5/R8/W6/S6.5",
  });
}

  if (
    (programText.includes("gre") || programText.includes("gmat")) &&
    !String(gre.status || "").toLowerCase().includes("taken") &&
    !gre.total
  ) {
    questions.push({
      id: "gre_gmat",
      category: "Test Requirement",
      priority: "Medium",
      question: "你是否已经考过 GRE / GMAT？如果有，分数是多少？",
      why_it_matters:
        "部分项目会推荐或要求 GRE/GMAT。缺少这类信息时，系统只能标记为需核验风险。",
      placeholder: "例如：GRE 325，Q168，V157，AWA 4.0；或 GMAT 700",
    });
  }

  if (isQuantHeavyProgram && !hasQuantCourse) {
    questions.push({
      id: "quant_courses",
      category: "Course Background",
      priority: "High",
      question: "你是否学过定量、编程或数据相关课程？",
      why_it_matters:
        "商业分析、金融科技、计算金融和数据方向通常会看统计、编程、数据库或机器学习基础。",
      placeholder:
        "例如：Python、统计学、概率论、线性代数、数据库、SQL、机器学习、金融文本挖掘",
    });
  }

  if (fit.breakdown.experienceFit < 15) {
    questions.push({
      id: "experience_detail",
      category: "Experience Evidence",
      priority: "High",
      question: "你有没有和该方向相关的实习、科研、竞赛或项目？",
      why_it_matters:
        "当前 Experience Fit 偏低。补充具体经历后，系统可以重新判断你的软背景支撑力度。",
      placeholder:
        "例如：做过 AI Agent 项目、金融文本挖掘课程项目、数据分析项目、产品实习、科研报告等",
    });
  }

  if (!hasEvidence) {
    questions.push({
      id: "evidence_output",
      category: "Evidence Output",
      priority: "Medium",
      question: "这些经历有没有可证明的产出？",
      why_it_matters:
        "项目 Demo、报告、用户数据、代码、论文、竞赛奖项等证据，会让申请叙事更可信。",
      placeholder:
        "例如：有 demo 链接、GitHub、报告、用户数据、课堂展示、竞赛奖项、论文初稿等",
    });
  }

  return questions.slice(0, 4);
}

function detectCoursesFromAnswer(answer: string) {
  const lower = answer.toLowerCase();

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
      keyword: ["finance", "金融"],
      course_name: "Finance-related Coursework",
      category: "Finance / FinTech",
    },
  ];

  return courseSignals
    .filter((item) =>
      item.keyword.some((keyword) => lower.includes(keyword.toLowerCase()))
    )
    .map((item) => ({
      course_name: item.course_name,
      category: item.category,
      grade: "User provided in clarification",
    }));
}

function inferExperienceFromAnswer(answer: string, questionId: string) {
  const lower = answer.toLowerCase();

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

  const uniqueDomainTags = Array.from(new Set(domainTags));
  const uniqueSkills = Array.from(new Set(skills));

  return {
    id: `clarification_exp_${Date.now()}`,
    type: questionId === "quant_courses" ? "coursework" : "user_clarification",
    title: "Clarified Experience / Evidence",
    organization: "User Input",
    duration_months: "Need user input",
    role: "Need user input",
    description: answer,
    skills: uniqueSkills.length > 0 ? uniqueSkills : ["User-provided evidence"],
    domain_tags:
      uniqueDomainTags.length > 0 ? uniqueDomainTags : ["Need manual review"],
    evidence: ["Clarification answer"],
    impact: {},
    application_value:
      "This information was added through the Clarification Agent and will be used to recalculate fit and personalize AI analysis.",
  };
}

function mergeClarificationAnswer(
  candidate: any,
  question: ClarificationQuestion,
  answer: string
) {
  const updated = JSON.parse(JSON.stringify(candidate || {}));

  updated.academic_profile = updated.academic_profile || {};
  updated.language_tests = updated.language_tests || {};
  updated.language_tests.ielts = updated.language_tests.ielts || {};
  updated.language_tests.gre_gmat = updated.language_tests.gre_gmat || {};
  updated.application_details = updated.application_details || {};
  updated.experiences = Array.isArray(updated.experiences)
    ? updated.experiences
    : [];

  if (question.id === "academic_score") {
    const avgMatch = answer.match(/(?:均分|平均分|百分制|average)?[^\d]{0,10}(\d{2}(?:\.\d+)?)/i);
    const gpaMatch = answer.match(/(?:gpa|绩点)[^\d]{0,10}(\d(?:\.\d+)?)/i);

    if (avgMatch?.[1]) {
      updated.academic_profile.percentage_average = `${avgMatch[1]}/100`;
    }

    if (gpaMatch?.[1]) {
      updated.academic_profile.gpa = gpaMatch[1];
      updated.academic_profile.gpa_scale = "4.0";
    }
  }

  if (question.id === "ielts_subscores") {
  const parsedIelts = parseIeltsFromAnswer(answer);

  updated.language_tests.ielts.taken = true;

  updated.language_tests.ielts.overall =
    parsedIelts.overall || updated.language_tests.ielts.overall || "";

  updated.language_tests.ielts.listening =
    parsedIelts.listening || updated.language_tests.ielts.listening || "";

  updated.language_tests.ielts.reading =
    parsedIelts.reading || updated.language_tests.ielts.reading || "";

  updated.language_tests.ielts.writing =
    parsedIelts.writing || updated.language_tests.ielts.writing || "";

  updated.language_tests.ielts.speaking =
    parsedIelts.speaking || updated.language_tests.ielts.speaking || "";
}
  if (question.id === "gre_gmat") {
    const greTotalMatch = answer.match(/(?:gre)[^\d]{0,10}(\d{3})/i);
    const greQuantMatch = answer.match(/(?:quant|数学|q)[^\d]{0,8}(\d{2,3})/i);
    const greVerbalMatch = answer.match(/(?:verbal|语文|v)[^\d]{0,8}(\d{2,3})/i);
    const greWritingMatch = answer.match(/(?:awa|aw)[^\d]{0,8}(\d(?:\.\d+)?)/i);

    updated.language_tests.gre_gmat.status = greTotalMatch?.[1]
      ? `GRE taken: ${greTotalMatch[1]}`
      : answer;
    updated.language_tests.gre_gmat.total =
      greTotalMatch?.[1] || updated.language_tests.gre_gmat.total || "";
    updated.language_tests.gre_gmat.quant =
      greQuantMatch?.[1] || updated.language_tests.gre_gmat.quant || "";
    updated.language_tests.gre_gmat.verbal =
      greVerbalMatch?.[1] || updated.language_tests.gre_gmat.verbal || "";
    updated.language_tests.gre_gmat.writing =
      greWritingMatch?.[1] || updated.language_tests.gre_gmat.writing || "";
  }

  if (question.id === "quant_courses") {
    const detectedCourses = detectCoursesFromAnswer(answer);
    updated.academic_profile.relevant_courses = [
      ...(updated.academic_profile.relevant_courses || []),
      ...detectedCourses,
    ];
  }

  if (
    question.id === "experience_detail" ||
    question.id === "evidence_output" ||
    question.id === "quant_courses"
  ) {
    updated.experiences.push(inferExperienceFromAnswer(answer, question.id));
  }

  updated.experience_text = [updated.experience_text, answer]
    .filter(Boolean)
    .join("\n\n");

  updated.application_details.clarification_answers = [
    ...(updated.application_details.clarification_answers || []),
    {
      question_id: question.id,
      category: question.category,
      question: question.question,
      answer,
      created_at: new Date().toISOString(),
    },
  ];

  return updated;
}

export default function ClarificationAgent({
  defaultCandidate,
  program,
}: {
  defaultCandidate: any;
  program: any;
}) {
  const [candidate, setCandidate] = useState(defaultCandidate);
  const [answers, setAnswers] = useState<Record<string, string>>({});

    function handleCandidateUpdate(updatedCandidate: any) {
    localStorage.setItem(
      "gradpilot_candidate_profile",
      JSON.stringify(updatedCandidate)
    );

    setCandidate(updatedCandidate);
  }

  useEffect(() => {
    const saved = localStorage.getItem("gradpilot_candidate_profile");

    if (saved) {
      setCandidate(JSON.parse(saved));
    }
  }, []);

  const fit = calculateFit(candidate, program);
  const questions = detectClarificationQuestions(candidate, program, fit);

  function updateAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  }

  function applyAnswer(question: ClarificationQuestion) {
  const answer = answers[question.id]?.trim();

  if (!answer) return;

  const updatedCandidate = mergeClarificationAnswer(
    candidate,
    question,
    answer
  );

  handleCandidateUpdate(updatedCandidate);

  setAnswers((prev) => ({
    ...prev,
    [question.id]: "",
  }));
}

  return (
    <>
      <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Clarification Agent
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              Missing Information Check
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Before generating the final AI analysis, GradPilot checks whether
              your profile is missing key information. Answering these questions
              will update your profile and recalculate the fit score.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-100 px-5 py-4 text-center">
            <p className="text-3xl font-bold">{fit.total}</p>
            <p className="text-sm text-slate-600">Updated Fit Score</p>
            <p className="mt-1 text-sm font-semibold">{fit.fitCategory}</p>
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900">
            <p className="font-semibold">Profile looks complete enough.</p>
            <p className="mt-1">
              GradPilot did not detect major missing information for this
              program. You can generate the AI fit analysis directly.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {questions.map((question) => (
              <div
                key={question.id}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {question.category} · {question.priority} Priority
                    </p>
                    <h3 className="mt-1 text-lg font-bold">
                      {question.question}
                    </h3>
                  </div>
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {question.why_it_matters}
                </p>

                <textarea
                  value={answers[question.id] || ""}
                  onChange={(event) =>
                    updateAnswer(question.id, event.target.value)
                  }
                  rows={3}
                  placeholder={question.placeholder}
                  className="mt-4 w-full rounded-2xl border border-slate-200 p-4 text-sm outline-none focus:border-slate-500"
                />

                <button
                  onClick={() => applyAnswer(question)}
                  className="mt-3 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                >
                  Apply answer and recalculate
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <AiProgramAnalysis
  candidate={candidate}
  program={program}
  fit={fit}
  onCandidateUpdate={handleCandidateUpdate}
/>
    </>
  );
}