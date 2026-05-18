"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState } from "react";

type Option = {
  label: string;
  value: string;
};

const backgroundOptions: Option[] = [
  { label: "金融", value: "Finance" },
  { label: "金融科技", value: "FinTech" },
  { label: "商科", value: "Business" },
  { label: "计算机", value: "Computer Science" },
  { label: "数据", value: "Data Science" },
  { label: "工程", value: "Engineering" },
  { label: "社科", value: "Social Science" },
  { label: "其他", value: "Other" },
];

const gradeOptions: Option[] = [
  { label: "90+", value: "90+" },
  { label: "88-90", value: "88-90" },
  { label: "85–87", value: "85-87" },
  { label: "80–84", value: "80-84" },
  { label: "75–79", value: "75-79" },
  { label: "75 以下", value: "Below 75" },
];

const languageOptions: Option[] = [
  { label: "IELTS 7.5+", value: "IELTS 7.5+" },
  { label: "IELTS 7.0", value: "IELTS 7.0" },
  { label: "IELTS 6.5", value: "IELTS 6.5" },
  { label: "准备中", value: "Still preparing" },
  { label: "还没开始", value: "Not started" },
];

const directionOptions: Option[] = [
  { label: "信息系统", value: "Information Systems" },
  { label: "商业分析", value: "Business Analytics" },
  { label: "金融科技", value: "FinTech" },
  { label: "技术管理", value: "Technology Management" },
  { label: "人机交互", value: "HCI" },
  { label: "数据科学", value: "Data Product" },
  { label: "AI 治理", value: "Tech Policy" },
  { label: "计算金融", value: "Computational Finance" },
  { label: "数字人文", value: "Digital Humanities" },
  { label: "还不确定", value: "Not sure yet" },
];

const experienceRelevanceOptions: Option[] = [
  { label: "强相关：经历和目标专业高度一致", value: "Strongly Relevant" },
  { label: "中相关：经历有部分技能或领域相关", value: "Moderately Relevant" },
  { label: "弱相关：经历较泛，但能体现能力", value: "Weakly Relevant" },
  { label: "不确定", value: "Not Sure" },
];

const experienceOptions: Option[] = [
  { label: "实习经历", value: "Internship" },
  { label: "科研", value: "Research" },
  { label: "课程项目", value: "Coursework" },
  { label: "竞赛", value: "Competition" },
  { label: "科技项目", value: "Tech Data AI Project" },
  { label: "金融 / 商业分析项目", value: "Finance Business Project" },
  { label: "暂无明显相关经历", value: "Limited Relevant Experience" },
];

const roleMap: Record<string, string[]> = {
  "Information Systems": [
    "AI Product Manager",
    "Information Systems Analyst",
    "Data Product Manager",
  ],
  "Business Analytics": [
    "Business Analyst",
    "Data Analyst",
    "Data Product Manager",
  ],
  FinTech: ["FinTech Product Manager", "Financial Technology Analyst"],
  "Technology Management": [
    "Technology Strategy",
    "Product Manager",
    "Innovation Manager",
  ],
  HCI: ["UX Researcher", "Product Manager", "Human-Centered AI Researcher"],
  "Data Product": ["Data Product Manager", "Data Analyst", "AI Product Manager"],
  "Tech Policy": ["Technology Policy Analyst", "AI Governance Analyst"],
  "Computational Finance": ["Quantitative Analyst", "Financial Data Analyst"],
  "Digital Humanities": [
    "UX Researcher",
    "Human-Centered Technology Researcher",
  ],
};

function gradeToAcademic(value: string) {
  if (value === "90+") {
    return { percentage_average: "92/100", gpa: "3.8" };
  }

  if (value === "88-90") {
    return { percentage_average: "89/100", gpa: "3.7" };
  }

  if (value === "85-87") {
    return { percentage_average: "86/100", gpa: "3.5" };
  }

  if (value === "80-84") {
    return { percentage_average: "82/100", gpa: "3.3" };
  }

  if (value === "75-79") {
    return { percentage_average: "77/100", gpa: "3.0" };
  }

  return { percentage_average: "72/100", gpa: "2.7" };
}

function languageToScore(value: string) {
  if (value === "IELTS 7.5+") {
    return {
      overall: "7.5",
      listening: "7.5",
      reading: "7.5",
      writing: "7.0",
      speaking: "7.0",
      planned_retake: false,
    };
  }

  if (value === "IELTS 7.0") {
    return {
      overall: "7.0",
      listening: "7.0",
      reading: "7.0",
      writing: "6.5",
      speaking: "6.5",
      planned_retake: false,
    };
  }

  if (value === "IELTS 6.5") {
    return {
      overall: "6.5",
      listening: "6.5",
      reading: "6.5",
      writing: "6.0",
      speaking: "6.0",
      planned_retake: true,
    };
  }

  if (value === "Still preparing") {
    return {
      overall: "6.5",
      listening: "6.5",
      reading: "6.5",
      writing: "6.0",
      speaking: "6.0",
      planned_retake: true,
    };
  }

  return {
    overall: "",
    listening: "",
    reading: "",
    writing: "",
    speaking: "",
    planned_retake: true,
  };
}

function extractProfileDetails(text: string) {
  const lower = text.toLowerCase();

  const averageMatch = text.match(
    /(?:均分|平均分|百分制|average)[^\d]{0,10}(\d{2}(?:\.\d+)?)/i
  );

  const gpaMatch = text.match(
    /(?:gpa|绩点)[^\d]{0,10}(\d(?:\.\d+)?)/i
  );

  const ieltsOverallMatch = text.match(
    /(?:雅思|ielts)[^\d]{0,10}(\d(?:\.\d+)?)/i
  );

  const ieltsListeningMatch = text.match(
    /(?:听力|listening|(?:^|[\s,，/（(])L)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsReadingMatch = text.match(
    /(?:阅读|reading|(?:^|[\s,，/（(])R)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsWritingMatch = text.match(
    /(?:写作|writing|(?:^|[\s,，/（(])W)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const ieltsSpeakingMatch = text.match(
    /(?:口语|speaking|(?:^|[\s,，/（(])S)\s*[:：]?\s*(\d(?:\.\d+)?)/i
  );

  const greTotalMatch = text.match(/(?:gre)[^\d]{0,10}(\d{3})/i);
  const greQuantMatch = text.match(/(?:quant|数学|q)[^\d]{0,8}(\d{2,3})/i);
  const greVerbalMatch = text.match(/(?:verbal|语文|v)[^\d]{0,8}(\d{2,3})/i);
  const greWritingMatch = text.match(/(?:awa|aw)[^\d]{0,8}(\d(?:\.\d+)?)/i);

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
      grade: "Need user input",
    }));

  const noInternship = /没有实习|无实习|no internship/i.test(text);
  const noResearch = /没有科研|无科研|no research/i.test(text);

  const detectedExperienceTypes: string[] = [];

  if (!noInternship && /实习|internship|intern/i.test(text)) {
    detectedExperienceTypes.push("Internship");
  }

  if (!noResearch && /科研|论文|research|paper|publication|报告/i.test(text)) {
    detectedExperienceTypes.push("Research");
  }

  if (/竞赛|比赛|competition|hackathon|商赛/i.test(text)) {
    detectedExperienceTypes.push("Competition");
  }

  if (/项目|project|作品集|demo|网站|web app|app/i.test(text)) {
    detectedExperienceTypes.push("Project Portfolio");
  }

  if (/数据|data|python|sql|机器学习|ai|agent|模型/i.test(text)) {
    detectedExperienceTypes.push("Tech Data AI Project");
  }

  if (/金融|finance|fintech|商业分析|business/i.test(text)) {
    detectedExperienceTypes.push("Finance Business Project");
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
  };
}

function buildExperienceObjects(
  selectedExperiences: string[],
  optionalText: string
) {
  const baseMap: Record<string, any> = {
    Internship: {
      type: "internship",
      title: "Internship Experience",
      skills: ["Industry Exposure", "Business Analysis", "Communication"],
      domain_tags: [
        "Technology Management",
        "Business Analytics",
        "FinTech",
        "Information Systems",
      ],
      evidence: ["Internship experience"],
      application_value:
        "Can strengthen career-oriented master applications if the role is relevant.",
    },

    Research: {
      type: "research",
      title: "Research / Paper / Report Experience",
      skills: ["Research", "Literature Review", "Analytical Writing"],
      domain_tags: [
        "Tech Policy",
        "HCI",
        "AI Governance",
        "Information Systems",
        "Digital Humanities",
      ],
      evidence: ["Research report, paper, or academic writing"],
      application_value:
        "Can support research-oriented, policy-oriented, HCI-related, or interdisciplinary programs.",
    },

    "Project Portfolio": {
      type: "project",
      title: "Personal Project / Portfolio",
      skills: [
        "Product Design",
        "Project Execution",
        "Problem Solving",
        "User Understanding",
      ],
      domain_tags: [
        "AI Product",
        "Data Product",
        "HCI",
        "Technology Management",
        "Information Systems",
      ],
      evidence: ["Demo, portfolio, product document, or project write-up"],
      application_value:
        "Can support AI Product, Technology Management, HCI, Data Product, and Information Systems programs.",
    },

    Coursework: {
      type: "coursework",
      title: "Relevant Coursework Project",
      skills: ["Course Project", "Academic Foundation", "Analytical Thinking"],
      domain_tags: ["Business Analytics", "FinTech", "Data Science"],
      evidence: ["Course report or presentation"],
      application_value:
        "Can support academic fit, especially when formal internships or research are limited.",
    },

    Competition: {
      type: "competition",
      title: "Competition / Hackathon / Business Case",
      skills: ["Problem Solving", "Presentation", "Project Execution"],
      domain_tags: [
        "Business Analytics",
        "AI Product",
        "Technology Management",
        "FinTech",
      ],
      evidence: ["Competition submission, award, deck, or final report"],
      application_value:
        "Can support applied programs if the competition topic is relevant to the target direction.",
    },

    "User Growth": {
      type: "project",
      title: "Growth / Social Media / Operations Project",
      skills: [
        "User Growth",
        "Content Strategy",
        "Marketing Analytics",
        "User Engagement",
      ],
      domain_tags: [
        "Marketing Analytics",
        "User Growth",
        "Business Analytics",
        "EdTech",
        "HCI",
      ],
      evidence: ["Platform data, engagement data, or user feedback"],
      application_value:
        "Can support marketing analytics, growth, EdTech, and user engagement narratives.",
    },

    "Tech Data AI Project": {
      type: "project",
      title: "Technology / Data / AI Project",
      skills: [
        "Data Analysis",
        "AI Application",
        "Python",
        "Machine Learning",
        "Information Systems",
      ],
      domain_tags: [
        "AI Product",
        "Data Product",
        "Business Analytics",
        "Information Systems",
        "Data Science",
        "Technology Management",
      ],
      evidence: ["Code, demo, dashboard, model, report, or system design"],
      application_value:
        "Can strongly support AI Product, Data Product, Information Systems, Business Analytics, and technical management programs.",
    },

    "Finance Business Project": {
      type: "project",
      title: "Finance / Business Analysis Project",
      skills: [
        "Financial Analysis",
        "Business Analysis",
        "Financial Data Analysis",
        "Market Research",
      ],
      domain_tags: [
        "FinTech",
        "Digital Finance",
        "Business Analytics",
        "Computational Finance",
      ],
      evidence: ["Finance project report, analysis deck, or business case"],
      application_value:
        "Can support FinTech, Digital Finance, Business Analytics, and finance-related analytics programs.",
    },

    "Limited Relevant Experience": {
      type: "other",
      title: "Limited Relevant Experience",
      skills: ["Need more experience evidence"],
      domain_tags: [],
      evidence: [],
      application_value:
        "Current experience support may be limited. The applicant may need to strengthen project, internship, research, or coursework evidence.",
    },
  };

  const experiences = selectedExperiences.map((item, index) => ({
    id: `user_exp_${index + 1}`,
    organization: "User Input",
    duration_months: "Need user input",
    role: "Need user input",
    description: optionalText || baseMap[item]?.application_value || item,
    impact: {},
    ...(baseMap[item] || {
      type: "other",
      title: item,
      skills: [item],
      domain_tags: [item],
      evidence: [],
      application_value: "Need more details from the user.",
    }),
  }));

  if (optionalText.trim()) {
    experiences.push({
      id: "user_exp_optional_text",
      type: "other",
      title: "Additional Application Details",
      organization: "User Input",
      duration_months: "Need user input",
      role: "Need user input",
      description: optionalText,
      skills: selectedExperiences,
      domain_tags: selectedExperiences,
      evidence: ["User-provided description"],
      impact: {},
      application_value:
        "This text may contain grades, courses, language subscores, GRE/GMAT, internships, research, competitions, and project details for more personalized analysis.",
    });
  }

  return experiences;
}

export default function QuickProfileForm({
  defaultCandidate,
  onCandidateChange,
}: {
  defaultCandidate: any;
  onCandidateChange: (candidate: any) => void;
}) {
  const [background, setBackground] = useState("FinTech");
  const [gradeLevel, setGradeLevel] = useState("85-87");
  const [languageLevel, setLanguageLevel] = useState("IELTS 7.0");

  const [selectedDirections, setSelectedDirections] = useState<string[]>([
    "Information Systems",
    "FinTech",
    "Business Analytics",
  ]);

  const [experienceRelevance, setExperienceRelevance] = useState(
    "Moderately Relevant"
  );

  const [selectedExperiences, setSelectedExperiences] = useState<string[]>([
    "Project Portfolio",
    "Tech Data AI Project",
    "Finance Business Project",
  ]);

  const [applicationText, setApplicationText] = useState(
    defaultCandidate.experience_text || ""
  );

  function toggleValue(
    value: string,
    current: string[],
    setter: (value: string[]) => void
  ) {
    if (value === "Not sure yet") {
      setter(["Not sure yet"]);
      return;
    }

    const filtered = current.filter((item) => item !== "Not sure yet");

    if (filtered.includes(value)) {
      setter(filtered.filter((item) => item !== value));
    } else {
      setter([...filtered, value]);
    }
  }

  function handleAnalyze() {
    const academic = gradeToAcademic(gradeLevel);
    const language = languageToScore(languageLevel);
    const profileDetails = extractProfileDetails(applicationText);

    const mergedExperienceTypes = Array.from(
      new Set([
        ...selectedExperiences,
        ...profileDetails.detected_experience_types,
      ])
    );

    const normalizedDirections = selectedDirections.includes("Not sure yet")
      ? [
          "Information Systems",
          "FinTech",
          "Business Analytics",
          "Technology Management",
          "Data Product",
        ]
      : selectedDirections;

    const normalizedRoles = Array.from(
      new Set(
        normalizedDirections.flatMap((direction) => roleMap[direction] || [])
      )
    );

    const experiences = buildExperienceObjects(
      mergedExperienceTypes,
      applicationText
    ).map((exp: any) => ({
      ...exp,
      relevance_level: experienceRelevance,
    }));

    const newCandidate = {
      ...defaultCandidate,
      candidate_id: "user_input_candidate",
      data_mode: "user_input_quick_profile",
      experience_relevance: experienceRelevance,
      application_details: profileDetails,

      academic_profile: {
        ...defaultCandidate.academic_profile,
        major: background,
        minor: "",
        percentage_average:
          profileDetails.academic.percentage_average ||
          academic.percentage_average,
        gpa: profileDetails.academic.gpa || academic.gpa,
        gpa_scale: "4.0",
        relevant_courses: [
          ...(defaultCandidate.academic_profile?.relevant_courses || []),
          ...profileDetails.detected_courses,
        ],
      },

      language_tests: {
        ...defaultCandidate.language_tests,
        ielts: {
          ...defaultCandidate.language_tests?.ielts,
          taken:
            languageLevel !== "Not started" ||
            Boolean(profileDetails.language.ielts_overall),
          overall: profileDetails.language.ielts_overall || language.overall,
          listening: profileDetails.language.listening || language.listening,
          reading: profileDetails.language.reading || language.reading,
          writing: profileDetails.language.writing || language.writing,
          speaking: profileDetails.language.speaking || language.speaking,
          planned_retake: language.planned_retake,
        },
        gre_gmat: {
          ...defaultCandidate.language_tests?.gre_gmat,
          status: profileDetails.tests.gre_total
            ? `GRE taken: ${profileDetails.tests.gre_total}`
            : "Need user input / not prioritized in quick profile",
          total: profileDetails.tests.gre_total || "",
          verbal: profileDetails.tests.gre_verbal || "",
          quant: profileDetails.tests.gre_quant || "",
          writing: profileDetails.tests.gre_writing || "",
        },
      },

      goals_preferences: {
        ...defaultCandidate.goals_preferences,
        target_roles:
          normalizedRoles.length > 0
            ? normalizedRoles
            : [
                "AI Product Manager",
                "Data Product Manager",
                "FinTech Product Manager",
              ],
        target_directions: normalizedDirections,
        preferred_regions: defaultCandidate.goals_preferences
          ?.preferred_regions || ["US", "UK", "Hong Kong", "Singapore", "Europe"],
      },

      experience_text: applicationText,
      experiences,
    };

    localStorage.setItem(
      "gradpilot_candidate_profile",
      JSON.stringify(newCandidate)
    );

    onCandidateChange(newCandidate);
  }

  return (
    <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold">Quick Profile</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
        先用按钮快速选择，再在补充框里写具体成绩、课程、语言小分、GRE/GMAT、实习、科研、竞赛和项目细节。
      </p>

      <div className="mt-6 space-y-8">
        <OptionGroup
          title="1. 你的本科背景是什么？"
          options={backgroundOptions}
          selected={background}
          onSelect={setBackground}
        />

        <OptionGroup
          title="2. 你的成绩大概在哪个区间？"
          options={gradeOptions}
          selected={gradeLevel}
          onSelect={setGradeLevel}
        />

        <OptionGroup
          title="3. 你的语言状态如何？"
          options={languageOptions}
          selected={languageLevel}
          onSelect={setLanguageLevel}
        />

        <MultiOptionGroup
          title="4. 你正在考虑哪些硕士专业方向？"
          options={directionOptions}
          selected={selectedDirections}
          onToggle={(value) =>
            toggleValue(value, selectedDirections, setSelectedDirections)
          }
        />

        <OptionGroup
          title="5. 你的软背景和目标专业方向相关度如何？"
          options={experienceRelevanceOptions}
          selected={experienceRelevance}
          onSelect={setExperienceRelevance}
        />

        <MultiOptionGroup
          title="6. 你有哪些软背景经历？"
          options={experienceOptions}
          selected={selectedExperiences}
          onToggle={(value) =>
            toggleValue(value, selectedExperiences, setSelectedExperiences)
          }
        />

        <div>
          <label className="text-sm font-semibold text-slate-700">
            补充具体个人信息
          </label>
          <textarea
            value={applicationText}
            onChange={(event) => setApplicationText(event.target.value)}
            rows={5}
            className="mt-2 w-full rounded-2xl border border-slate-200 p-4 text-sm outline-none focus:border-slate-500"
            placeholder="可以写：均分/GPA、核心课程、雅思小分、GRE/GMAT、实习、科研、竞赛、项目细节。例如：均分88，GPA 3.65，雅思7.0（L7.5/R8/W6/S6.5），GRE 325 Q168，学过Python、统计、数据库，做过金融文本挖掘课程项目和AI Agent项目。"
          />
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        className="mt-8 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
      >
        Analyze My Fit
      </button>
    </section>
  );
}

function OptionGroup({
  title,
  options,
  selected,
  onSelect,
}: {
  title: string;
  options: Option[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div>
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onSelect(option.value)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${
              selected === option.value
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MultiOptionGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div>
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option.value);

          return (
            <button
              key={option.value}
              onClick={() => onToggle(option.value)}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}