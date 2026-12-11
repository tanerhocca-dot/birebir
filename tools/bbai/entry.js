// BireBir · Yapay zekâ köprüsü (Firebase AI Logic · Gemini Developer API)
// Derleme: tools/bbai/build.sh → kökte bbai.js. Anahtar yok: ortak Firebase yapılandırması (config.js) kullanılır.
import { initializeApp, getApps } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

// App Check (Fraud Defense / reCAPTCHA Enterprise site anahtarı, gizli değildir). Yalnız kayıtlı alan adlarında açılır.
const APPCHECK_KEY = '6LdNbEQuAAAAAFLieDAn4aWb3ZY-C8MUnQHriMjF';
const APPCHECK_HOSTS = /(^|\.)(birebironline\.com\.tr|sinifpusulasi\.com\.tr)$/;

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
let ai = null;
function init() {
  if (ai) return ai;
  const cfg = window.SP_FIREBASE;
  if (!cfg) throw { code: 'config' };
  let app = getApps().find(a => a.name === 'bbai');
  if (!app) {
    app = initializeApp(cfg, 'bbai');
    if (APPCHECK_HOSTS.test(location.hostname)) {
      try { initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(APPCHECK_KEY), isTokenAutoRefreshEnabled: true }); }
      catch (e) { console.warn('[BBAI] App Check', e && e.message); }
    }
  }
  ai = getAI(app, { backend: new GoogleAIBackend() });
  return ai;
}
function code(e) {
  const m = String((e && (e.message || e.code)) || e || '');
  if (/App Check|appCheck|UNAUTHENTICATED|401/i.test(m)) return 'appcheck';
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
