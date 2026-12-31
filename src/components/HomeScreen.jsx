import { playSound } from '../utils/audio';
import { LeakBlock } from '../leak/LeakBlock';

const CHALLENGE_SOUND = 'https://www.myinstants.com/media/sounds/challenge_complete_uHsY1YS.mp3';

// الألعاب الجاهزة (wide = كرت بعرض الشاشة)
const readyModes = [
  {
    id: 'quiz',
    title: 'أسئلة التحدي',
    desc: '100 سؤال، من السهل للمستحيل',
    color: '#5fd364',
    image: '/images/HomeImages/quiz.webp',
    sound: CHALLENGE_SOUND,
    wide: true
  },
  {
    id: 'who-am-i',
    title: 'من أنا؟',
    desc: 'حزازير الوحوش والأغراض',
    color: '#c77dff',
    image: '/images/HomeImages/who-am-i.webp',
    sound: CHALLENGE_SOUND
  },
  {
    id: 'crafting',
    title: 'الكرافتينج',
    desc: 'طاولة الصنع 3×3',
    color: '#ffb84d',
    image: '/images/HomeImages/crafting.webp',
    sound: '/sounds/crafting.ogg'
  },
  {
    id: 'sound-quiz',
    title: 'تحدي الأصوات',
    desc: 'احزر صوت اللعبة',
    color: '#ff6b9d',
    image: '/images/HomeImages/sound-quiz.webp',
    sound: CHALLENGE_SOUND,
    wide: true
  }
];

// لما تجهز لعبة: انقلها لقائمة readyModes مع صورة خاصة فيها
const upcomingModes = [
  { id: 'true-false', title: 'صح أم خطأ', icon: '⏱️' },
  { id: 'memory-game', title: 'الذاكرة', icon: '🃏' },
  { id: 'zoom-quiz', title: 'خمن الصورة', icon: '🔍' },
  { id: 'auction-quiz', title: 'أقرب رقم', icon: '🔢' }
];

export function HomeHeader({ onOpenSettings }) {
  return (
    <header className="home-header">
      <h1 className="mc-font home-title" dir="ltr">Triple Axe</h1>
      <button
        type="button"
        className="home-settings-button"
        aria-label="إعدادات اللعبة"
        onClick={() => {
          playSound('click');
          onOpenSettings();
        }}
      >
        ⚙️
      </button>
    </header>
  );
}

export function HomeScreen({ onSelectMode }) {
  const handleModeClick = (mode) => {
    playSound(mode.sound);
    onSelectMode(mode.id);
  };

  return (
    <main>
      {/* التشويق للتحديث الجاي */}
      <LeakBlock />

      <div className="game-grid">
        {readyModes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className={`game-card${mode.wide ? ' game-card-wide' : ''}`}
            style={{ '--accent': mode.color }}
            onClick={() => handleModeClick(mode)}
          >
            <img className="game-card-image" src={mode.image} alt="" />
            <span className="game-card-text">
              <span className="game-card-title">{mode.title}</span>
              <span className="game-card-desc">{mode.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <section aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="upcoming-title">قريباً</h2>
        <ul className="upcoming-grid">
          {upcomingModes.map((mode) => (
            <li key={mode.id} className="upcoming-card">
              <span aria-hidden="true">{mode.icon}</span>
              {mode.title}
            </li>
          ))}
        </ul>
      </section>

      <footer className="home-footer">🕊️ تم تصميم الموقع عن طريق الحمامة</footer>
    </main>
  );
}
