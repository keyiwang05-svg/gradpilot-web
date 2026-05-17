/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyRecord = Record<string, any>;

function toArray(value: any): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  return [String(value)];
}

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

function countOverlap(source: string[], targetText: string): number {
  const normalizedTarget = targetText.toLowerCase();
  return source.filter((item) => normalizedTarget.includes(item.toLowerCase())).length;
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(value, max));
}

export function calculateFit(candidate: AnyRecord, program: AnyRecord) {
  const academicText = textOf(candidate.academic_profile).toLowerCase();
  const programText = textOf(program).toLowerCase();

  const programCategories = toArray(program.category);
  const programKeywords = toArray(program.core_keywords);
  const programRoles = toArray(program.target_roles);
  const preferredBackground = toArray(program.preferred_background);

  const targetDirections = toArray(candidate.goals_preferences?.target_directions);
  const targetRoles = toArray(candidate.goals_preferences?.target_roles);
  const preferredRegions = toArray(candidate.goals_preferences?.preferred_regions);

  const experiences = Array.isArray(candidate.experiences) ? candidate.experiences : [];
  const experienceTags = experiences.flatMap((exp: AnyRecord) => [
    ...toArray(exp.domain_tags),
    ...toArray(exp.skills),
    exp.type,
    exp.title,
  ]);

  // 1. Academic Fit, 20
  let academicFit = 8;

  academicFit += clamp(countOverlap(preferredBackground, academicText) * 2, 4);
  academicFit += clamp(countOverlap(programCategories, academicText) * 2, 3);
  academicFit += clamp(countOverlap(programKeywords, academicText), 3);

  const avg = parseNumber(candidate.academic_profile?.percentage_average);
  const gpa = parseNumber(candidate.academic_profile?.gpa);

  if (avg !== null) {
    if (avg >= 85) academicFit += 4;
    else if (avg >= 80) academicFit += 3;
    else if (avg >= 75) academicFit += 2;
    else academicFit += 1;
  } else if (gpa !== null) {
    if (gpa >= 3.5) academicFit += 4;
    else if (gpa >= 3.2) academicFit += 3;
    else academicFit += 1;
  }

  academicFit = clamp(academicFit, 20);

  // 2. Language & Test Fit, 15
  let languageFit = 0;
  const ielts = candidate.language_tests?.ielts || {};
  const overall = parseNumber(ielts.overall);
  const subscores = [
    parseNumber(ielts.listening),
    parseNumber(ielts.reading),
    parseNumber(ielts.writing),
    parseNumber(ielts.speaking),
  ].filter((v): v is number => v !== null);

  if (overall !== null) {
    if (overall >= 7.5) languageFit += 5;
    else if (overall >= 7.0) languageFit += 4;
    else if (overall >= 6.5) languageFit += 3;
    else languageFit += 1;
  }

  if (subscores.length === 4) {
    const minSub = Math.min(...subscores);
    if (minSub >= 6.5) languageFit += 5;
    else if (minSub >= 6.0) languageFit += 3;
    else languageFit += 1;
  }

  const greRequirement = String(program.requirements?.gre_gmat || "").toLowerCase();
  const greStatus = String(candidate.language_tests?.gre_gmat?.status || "").toLowerCase();

  if (greRequirement.includes("required") && greStatus.includes("not taken")) {
    languageFit += 1;
  } else if (greRequirement.includes("preferred") && greStatus.includes("not taken")) {
    languageFit += 2;
  } else {
    languageFit += 4;
  }

  if (ielts.planned_retake) languageFit += 1;

  languageFit = clamp(languageFit, 15);

  // 3. Experience Fit, 25
  let experienceFit = 6;
  experienceFit += clamp(countOverlap(experienceTags, programText) * 2, 10);
  experienceFit += clamp(countOverlap(programCategories, textOf(experiences)) * 2, 5);
  experienceFit += clamp(countOverlap(programKeywords, textOf(experiences)), 4);

  const hasEvidence = textOf(experiences).toLowerCase().includes("demo")
    || textOf(experiences).toLowerCase().includes("user")
    || textOf(experiences).toLowerCase().includes("data")
    || textOf(experiences).toLowerCase().includes("report");

  if (hasEvidence) experienceFit += 4;

  experienceFit = clamp(experienceFit, 25);

  // 4. Career Fit, 20
  let careerFit = 6;
  careerFit += clamp(countOverlap(targetRoles, textOf(programRoles)) * 3, 8);
  careerFit += clamp(countOverlap(targetDirections, textOf(programCategories)) * 2, 6);
  careerFit += clamp(countOverlap(targetRoles, programText), 3);

  careerFit = clamp(careerFit, 20);

  // 5. Preference Fit, 10
  let preferenceFit = 0;
  const country = String(program.country || "");
  if (preferredRegions.some((region) => country.toLowerCase().includes(region.toLowerCase()))) {
    preferenceFit += 4;
  }

  const userStyle = String(candidate.goals_preferences?.program_style || "").toLowerCase();
  const programStyle = String(program.academic_orientation || "").toLowerCase();

  if (userStyle.includes("career") && programStyle.includes("career")) preferenceFit += 3;
  else if (userStyle.includes("balanced") && programStyle.includes("balanced")) preferenceFit += 3;
  else preferenceFit += 1;

  preferenceFit += 3;
  preferenceFit = clamp(preferenceFit, 10);

  // 6. Readiness Fit, 10
  let readinessFit = 0;
  const readiness = candidate.application_readiness || {};

  if (readiness.cv_ready) readinessFit += 2;
  if (readiness.sop_ready) readinessFit += 2;
  if (readiness.recommendation_letters_ready) readinessFit += 2;
  if (readiness.portfolio_ready || readiness.project_demo_ready) readinessFit += 2;
  if (readiness.school_list_ready) readinessFit += 2;

  readinessFit = clamp(readinessFit, 10);

  const total =
    academicFit +
    languageFit +
    experienceFit +
    careerFit +
    preferenceFit +
    readinessFit;

  const fitCategory =
    total >= 85 ? "Strong Match" :
    total >= 70 ? "Match" :
    total >= 55 ? "Risky Match" :
    "Not Recommended";

  const difficulty = String(program.difficulty_level || "").toLowerCase();

  const schoolListTier =
    fitCategory === "Not Recommended" ? "Not Priority" :
    difficulty.includes("reach") ? "Reach" :
    difficulty.includes("safer") ? "Safer" :
    total >= 85 ? "Match" :
    total >= 70 ? "Match" :
    "Reach";

  return {
    total,
    fitCategory,
    schoolListTier,
    breakdown: {
      academicFit,
      languageFit,
      experienceFit,
      careerFit,
      preferenceFit,
      readinessFit,
    },
  };
}