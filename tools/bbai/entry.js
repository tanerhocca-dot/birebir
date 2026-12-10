// BireBir · Yapay zekâ köprüsü (Firebase AI Logic · Gemini Developer API)
// Derleme: tools/bbai/build.sh → kökte bbai.js. Anahtar yok: ortak Firebase yapılandırması (config.js) kullanılır.
import { initializeApp, getApps } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';

const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
let ai = null;
function init() {
  if (ai) return ai;
  const cfg = window.SP_FIREBASE;
  if (!cfg) throw { code: 'config' };
  const app = getApps().find(a => a.name === 'bbai') || initializeApp(cfg, 'bbai');
  ai = getAI(app, { backend: new GoogleAIBackend() });
  return ai;
}
function code(e) {
  const m = String((e && (e.message || e.code)) || e || '');
  if (/API has not been used|SERVICE_DISABLED|not enabled|PERMISSION_DENIED|403/i.test(m)) return 'disabled';
  if (/prepayment|credits are depleted|billing|402/i.test(m)) return 'credit';
  if (/quota|RESOURCE_EXHAUSTED|429/i.test(m)) return 'quota';
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'network';
  if (/not found|404|unsupported/i.test(m)) return 'model';
  return 'error';
}
// json(system, prompt) → ayrıştırılmış JSON nesnesi
async function json(system, prompt) {
  init();
  let last;
  for (const name of MODELS) {
    try {
      const model = getGenerativeModel(ai, {
        model: name,
        systemInstruction: system,
        generationConfig: { responseMimeType: 'application/json', temperature: 0.6 }
      });
      const r = await model.generateContent(prompt);
      let t = (r.response.text() || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
      return JSON.parse(t);
    } catch (e) {
      last = e; const c = code(e);
      console.warn('[BBAI]', name, c, e && e.message);
      if (c !== 'model' && c !== 'error') break; // başka modelde de değişmez
    }
  }
  throw { code: code(last), message: last && last.message };
}
window.BBAI = { json, models: MODELS };
