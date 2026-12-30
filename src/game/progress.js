const KEY = 'tripleaxe-progress-v1';
const DEV_KEY = 'tripleaxe-dev-mode';

// مود المطوّر موجود بس لما نشغّل المشروع بـ npm run dev، وما بيطلع بالنسخة المنشورة
export const DEV_AVAILABLE = import.meta.env.DEV;
export function loadDevMode() {
  try {
    return DEV_AVAILABLE && localStorage.getItem(DEV_KEY) === '1';
  } catch {
    return false;
  }
}
export function saveDevMode(on) {
  try {
    localStorage.setItem(DEV_KEY, on ? '1' : '0');
  } catch {
    // التخزين مسكّر، بضل شغال لحد ما تسكّر الصفحة
  }
}

const FRESH = { level: 1, gems: 60, stars: {}, gift: '', name: '', sound: true, vibrate: true };

export function loadProgress() {
  try {
    return { ...FRESH, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { ...FRESH };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // التخزين مسكّر (تصفح خفي مثلاً)، بنكمل بدون حفظ
  }
}

// الحركات: اختيار اللاعب من الإعدادات، وإذا ما اختار بنمشي على إعداد جهازه
export const wantsMotion = (progress) => progress.motion ?? !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const freshProgress = (keep) => ({ ...FRESH, gift: keep.gift, name: keep.name, sound: keep.sound, vibrate: keep.vibrate, motion: keep.motion });
