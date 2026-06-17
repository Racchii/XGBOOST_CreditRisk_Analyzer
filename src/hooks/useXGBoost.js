// Pure XGBoost traversal & prediction logic — no React, no DOM deps

export function evaluateTreeNode(node, features, activePath = []) {
  activePath.push(node.nodeid)
  if (node.leaf !== undefined) return { value: node.leaf, path: activePath }
  const goYes = features[node.split] < node.split_condition
  const nextId = goYes ? node.yes : node.no
  const nextNode = node.children.find(c => c.nodeid === nextId)
  if (!nextNode) return { value: 0, path: activePath }
  return evaluateTreeNode(nextNode, features, activePath)
}

export function predictRisk(trees, features) {
  if (!trees || !trees.length) return { probability: 0.5, logOdds: 0, treePaths: [] }
  let sumLeaves = 0
  const treePaths = []
  trees.forEach(tree => {
    const res = evaluateTreeNode(tree, features)
    sumLeaves += res.value
    treePaths.push(res.path)
  })
  const probability = 1.0 / (1.0 + Math.exp(-sumLeaves))
  return { probability, logOdds: sumLeaves, treePaths }
}

export const FEATURE_NAMES = {
  credit_score: 'Credit Score',
  debt_to_income: 'Debt-to-Income',
  historical_defaults: 'Prior Defaults',
  income: 'Income Level',
  emp_length: 'Job Tenure',
  loan_amount: 'Loan Amount',
  age: 'Applicant Age',
  home_ownership: 'Home Status',
}

export function getFeatureName(key) {
  const KNOWN = {
    credit_score: 'Credit Score',
    debt_to_income: 'Debt-to-Income',
    historical_defaults: 'Prior Defaults',
    income: 'Income Level',
    emp_length: 'Job Tenure',
    loan_amount: 'Loan Amount',
    age: 'Applicant Age',
    home_ownership: 'Home Status',
  }
  if (KNOWN[key]) return KNOWN[key]
  // Auto-format: replace underscores/hyphens, title-case
  return key.replace(/[_-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export function computeShap(trees, featureStats, currentFeatures, currentLogOdds) {
  if (!trees || !featureStats) return []

  const medians = {}
  Object.keys(featureStats).forEach(f => { medians[f] = featureStats[f].median })

  const pBase = predictRisk(trees, medians).probability
  const pFinal = 1.0 / (1.0 + Math.exp(-currentLogOdds))

  const impacts = Object.keys(currentFeatures).map(feat => {
    const modified = { ...currentFeatures, [feat]: medians[feat] }
    const modProb = predictRisk(trees, modified).probability
    return { feature: feat, rawVal: pFinal - modProb, label: getFeatureName(feat) }
  })

  const totalDiff = pFinal - pBase
  const rawSum = impacts.reduce((s, i) => s + i.rawVal, 0)
  const scale = Math.abs(rawSum) > 0.001 ? totalDiff / rawSum : 0

  const shapValues = impacts
    .map(i => ({ ...i, value: i.rawVal * scale }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))

  // Build waterfall steps
  let running = pBase
  const steps = [{ label: 'Baseline Risk', start: 0, end: pBase * 100, cls: 'base' }]

  shapValues.forEach(s => {
    if (Math.abs(s.value) < 0.005) return
    const start = running * 100
    const end = (running + s.value) * 100
    running += s.value
    steps.push({ label: s.label, start, end, value: s.value * 100 })
  })
  steps.push({ label: 'Final Risk Score', start: 0, end: pFinal * 100, cls: 'final' })

  return steps
}

export function generateMockPortfolio(size = 200) {
  const randNorm = (mean, std) => {
    let u = 0, v = 0
    while (!u) u = Math.random()
    while (!v) v = Math.random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * std + mean
  }
  return Array.from({ length: size }, () => {
    const income = Math.max(15000, Math.min(250000, randNorm(65000, 32000)))
    const credit_score = Math.max(300, Math.min(850, randNorm(640, 95)))
    const defProb = Math.max(0, (850 - credit_score) / 600 * 0.35)
    let historical_defaults = 0
    if (Math.random() < defProb) historical_defaults = 1
    if (Math.random() < defProb * 0.4) historical_defaults = 2
    const loan_amount = Math.max(1000, Math.min(50000, randNorm(12000 + income * 0.05, 8000)))
    const debt_to_income = Math.max(0.02, Math.min(0.80, (loan_amount / 5 + Math.random() * 8000) / income))
    const age = Math.max(18, Math.min(75, Math.floor(randNorm(44, 15))))
    const emp_length = Math.max(0, Math.min(age - 18, Math.floor(Math.random() * (age - 18) * 0.6)))
    const home_ownership = Math.random() < 0.4 ? 0 : Math.random() < 0.9 ? 1 : 2
    return { age, income, emp_length, loan_amount, debt_to_income, credit_score, historical_defaults, home_ownership }
  })
}
