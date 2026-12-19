// Learner progress. Phase 1 keeps everything in this browser (anonymous, nothing sent).
// Shape is versioned so it can be migrated to Supabase tables (supabase/07_simulator.sql) later.
const KEY = "icSim";
const blank = () => ({ v: 1, createdAt: new Date().toISOString(), contexts: [], contextsAsked: false,
  attempts: [], manual: [], agreements: {}, prefs: { research: false } });
let state;
export const load = () => { try { state = { ...blank(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) } } catch (e) { state = blank() } return state };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {} };
export const get = () => state || load();
export const update = fn => { fn(get()); save(); return state };
export const wipe = () => { try { localStorage.removeItem(KEY) } catch (e) {} state = blank(); return state };
export const exportJSON = () => JSON.stringify(get(), null, 2);
export const lastAttempt = kind => [...get().attempts].reverse().find(a => a.kind === kind && a.done);
export const uid = () => Math.random().toString(36).slice(2, 10);
