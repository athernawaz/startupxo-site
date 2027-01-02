// WHAT IS REMEMBERED, only in the player's own browser: rupees, things bought, best run, and the three small jobs. Nothing is lost by staying away
import { LOOT } from './rules.js'
export const save = (() => { let q = {}; try { q = JSON.parse(localStorage.getItem('chor-sipahi')) || {} } catch { } return { rs: 0, best: 0, far: 0, own: ['aam'], loot: 'aam', done: 0, jobs: [0, 1, 2], sum: {}, runs: 0, seen: {}, ...q } })()
if (!save.own.includes(save.loot) || !LOOT.some((l) => l.k === save.loot)) save.loot = 'aam'
export const keep = () => { try { localStorage.setItem('chor-sipahi', JSON.stringify(save)) } catch { } }
// [what is counted, how many, the words, all: counted over several runs]
export const JOBS = [
  ['coins', 40, 'Pick up 40 rupees in one run'], ['jump', 15, 'Jump 15 times in one run'], ['far', 420, 'Get out of the station'], ['slide', 12, 'Duck 12 times in one run'], ['gift', 2, 'Find 2 helpers in one run'], ['roof', 120, 'Run 120 m on train roofs', 1],
  ['far', 900, 'Reach Badami Bagh'], ['coins', 120, 'Pick up 120 rupees in one run'], ['clean', 600, 'Run 600 m without a stumble'], ['patang', 1, 'Fly with a kite'], ['far', 1320, 'Reach the Ravi Bridge'], ['train', 4, 'Get past 4 moving trains in one run'],
  ['roof', 200, 'Run 200 m on train roofs in one run'], ['khussa', 2, 'Find the jumping shoes twice', 1], ['coins', 500, 'Pick up 500 rupees in all', 1], ['far', 1700, 'Cross the Ravi'], ['jump', 40, 'Jump 40 times in one run'], ['chai', 3, 'Drink 3 cups of chai', 1],
  ['clean', 1300, 'Run 1300 m without a stumble'], ['coins', 260, 'Pick up 260 rupees in one run'], ['far', 2100, 'Run one whole round'], ['gift', 5, 'Find 5 helpers in one run'], ['train', 10, 'Get past 10 moving trains in one run'], ['roof', 1000, 'Run 1000 m on train roofs in all', 1],
  ['slide', 45, 'Duck 45 times in one run'], ['far', 3000, 'Run 3000 m in one go'], ['coins', 2500, 'Pick up 2500 rupees in all', 1], ['clean', 2200, 'Run 2200 m without a stumble'], ['patang', 4, 'Fly with 4 kites', 1], ['far', 4200, 'Run two whole rounds'],
]
export const job = (i) => JOBS[i % JOBS.length], times = () => Math.min(10, 1 + Math.floor(save.done / 3))
export const count = (i, run) => { const [k, n, , all] = job(i), had = all ? save.sum[i] || 0 : 0; return Math.min(n, Math.floor(had + (run?.[k] || 0))) }
// counts one run. Jobs that are done are paid at once; the next ones come with the next run
export function check(run, paid) { const out = []; for (const i of save.jobs) if (!paid.has(i) && count(i, run) >= job(i)[1]) { paid.add(i); save.done++; save.rs += 50; out.push(job(i)) } return out }
export function close(run, paid) { for (const i of save.jobs) if (job(i)[3]) save.sum[i] = (save.sum[i] || 0) + (run[job(i)[0]] || 0); save.jobs = save.jobs.map((i) => { if (!paid.has(i)) return i; delete save.sum[i]; let n = Math.max(...save.jobs, save.top || 0) + 1; save.top = n; return n }); keep() }
// a challenge holds only which course it was and how many points. Never a name
export const link = (seed, score, loot) => `${location.origin}${location.pathname}?run=${seed.toString(36)}-${Math.round(score).toString(36)}-${LOOT.findIndex((l) => l.k === loot)}`
export const dare = (q) => { const m = /^([0-9a-z]{1,7})-([0-9a-z]{1,6})(?:-(\d))?$/.exec(q || ''); return m ? { seed: parseInt(m[1], 36), score: parseInt(m[2], 36) } : null }
