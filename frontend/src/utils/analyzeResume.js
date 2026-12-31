const skillCatalog = [
  'JavaScript', 'TypeScript', 'Java', 'Python', 'C#', '.NET', 'C++', 'Go', 'Rust', 'PHP', 'Ruby',
  'React', 'Node.js', 'Express', 'Next.js', 'Angular', 'Vue', 'HTML', 'CSS', 'Tailwind',
  'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'REST API', 'GraphQL',
  'Spring Boot', 'Spring Security', 'Microservices', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'Google Cloud', 'Terraform', 'Jenkins', 'CI/CD', 'Linux', 'Git',
  'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'Data Analysis', 'Data Visualization',
  'Power BI', 'Tableau', 'Excel', 'Cybersecurity', 'Figma', 'Agile', 'Scrum',
  'Jest', 'Playwright', 'Selenium', 'Testing', 'Swift', 'Kotlin', 'Android', 'iOS',
]

const stopWords = new Set([
  'about', 'across', 'after', 'also', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by',
  'can', 'candidate', 'company', 'experience', 'for', 'from', 'have', 'having', 'in', 'include',
  'including', 'into', 'is', 'it', 'its', 'job', 'looking', 'must', 'need', 'needed', 'of', 'on',
  'or', 'our', 'preferred', 'proficiency', 'required', 'requirements', 'responsibilities', 'role',
  'skills', 'strong', 'team', 'the', 'their', 'this', 'to', 'using', 'we', 'well', 'with', 'will',
  'work', 'you', 'your',
])

function normalize(text) {
  return ` ${text.toLowerCase().replace(/[^a-z0-9+#.]+/g, ' ').replace(/\s+/g, ' ').trim()} `
}

function containsTerm(text, term) {
  return text.includes(normalize(term))
}

function extractKeywords(jobDescription) {
  const normalizedDescription = normalize(jobDescription)
  const detectedSkills = skillCatalog.filter((skill) => containsTerm(normalizedDescription, skill))
  const skillWords = new Set(detectedSkills.flatMap((skill) => normalize(skill).trim().split(' ')))
  const wordCounts = new Map()

  normalizedDescription.trim().split(' ').forEach((rawWord) => {
    const word = rawWord.replace(/^[^a-z0-9+#]+|[^a-z0-9+#]+$/g, '')
    if (word.length < 3 || stopWords.has(word) || /^\d+$/.test(word)) return
    wordCounts.set(word, (wordCounts.get(word) || 0) + 1)
  })

  const commonTerms = [...wordCounts.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .map(([word]) => word)
    .filter((word) => !skillWords.has(word))

  return [...new Set([...detectedSkills, ...commonTerms])].slice(0, 15)
}

export function analyzeResume({ resumeText, jobDescription, targetRole }) {
  const documentText = normalize(resumeText)
  const keywords = extractKeywords(`${targetRole} ${jobDescription}`)
  const matchedKeywords = keywords.filter((keyword) => containsTerm(documentText, keyword))
  const missingKeywords = keywords.filter((keyword) => !matchedKeywords.includes(keyword))
  const requiredSkills = skillCatalog.filter((skill) => containsTerm(normalize(`${targetRole} ${jobDescription}`), skill))
  const matchedSkills = requiredSkills.filter((skill) => containsTerm(documentText, skill))
  const missingSkills = requiredSkills.filter((skill) => !matchedSkills.includes(skill))
  const formatChecks = [
    { label: 'Contact details', passed: /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i.test(resumeText) || /\b\d{7,}\b/.test(resumeText) },
    { label: 'Professional summary', passed: /\b(summary|objective|profile)\b/i.test(resumeText) },
    { label: 'Experience or projects', passed: /\b(experience|employment|projects|work history)\b/i.test(resumeText) },
    { label: 'Education', passed: /\b(education|university|degree|certifications)\b/i.test(resumeText) },
    { label: 'Skills section', passed: /\b(skills|technologies|competencies)\b/i.test(resumeText) },
  ]
  const keywordScore = keywords.length ? (matchedKeywords.length / keywords.length) * 100 : 0
  const completenessScore = (formatChecks.filter((check) => check.passed).length / formatChecks.length) * 100
  const score = Math.round(keywordScore * 0.7 + completenessScore * 0.3)
  const suggestions = []

  if (missingKeywords.length) {
    suggestions.push(`Consider adding relevant terms such as ${missingKeywords.slice(0, 5).join(', ')} where they accurately reflect your experience.`)
  }
  formatChecks.filter((check) => !check.passed).forEach((check) => {
    suggestions.push(`Add a clearly labeled ${check.label.toLowerCase()} section.`)
  })
  if (!suggestions.length) suggestions.push('Your resume covers the detected requirements. Tailor each bullet to show measurable impact.')

  return {
    score,
    keywords,
    matchedKeywords,
    missingKeywords,
    requiredSkills,
    matchedSkills,
    missingSkills,
    formatChecks,
    suggestions,
  }
}
