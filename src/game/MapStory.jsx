import { useState } from 'react';
import { Hero } from './Hero';
import { Typed } from './Typed';
import { sfx } from './sfx';

// لافتة القصة: أحمد بحكي سطرين والتنين بمر من وراه
export function MapStory({ story, onClose }) {
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState(false);
  const calm = document.documentElement.dataset.motion === 'less';
  const last = at === story.lines.length - 1;
  const next = () => {
    if (!said) return setSaid(true);
    sfx('button');
    if (last) return onClose();
    setAt(at + 1);
    return setSaid(false);
  };
  return (
    <div className={`story story-${story.bg}`} role="dialog" aria-label="القصة">
      <img className="story-dragon" src="/art/ice-dragon-still.webp" alt="" />
      <div className="story-say">
        <div className="bubble" key={at}><Typed text={story.lines[at]} all={said || calm} onDone={() => setSaid(true)} /></div>
        <Hero tappable={false} yaw={-0.35} play={at ? 'point' : 'look'} cue={at} />
      </div>
      <button className="btn" onClick={next}>{last ? 'يلا نكسّر الثلج!' : 'وبعدين؟'}</button>
    </div>
  );
}
