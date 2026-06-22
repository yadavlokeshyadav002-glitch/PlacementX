export function normalizeTerms(input = []) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
  }

  return String(input)
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function calculateJobMatch({ resumeText = "", skills = [] }, job) {
  const haystack = `${resumeText} ${skills.join(" ")}`.toLowerCase();
  const criteria = normalizeTerms(job.criteria);
  const requiredSkills = normalizeTerms(job.skills);
  const requirements = [...new Set([...criteria, ...requiredSkills])];

  if (!requirements.length) {
    return { matched: true, score: 100, matchedTerms: [] };
  }

  const matchedTerms = requirements.filter((term) => haystack.includes(term));
  const score = Math.round((matchedTerms.length / requirements.length) * 100);

  return {
    matched: score >= (job.matchThreshold || 60),
    score,
    matchedTerms
  };
}
