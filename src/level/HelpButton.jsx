import { useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { HelpSlot } from './helpSlot';
import { Gem, Heart, Icon } from '../shared/Icon';
import { sfx } from '../shared/sfx';

// لمبة جنب سهم الرجوع، وبتفتح مساعدات المرحلة. اللوحة بتقرر شو المساعدات
export function Helps({ children }) {
  const slot = useContext(HelpSlot);
  const [open, setOpen] = useState(false);
  const toggle = () => {
    sfx('button');
    setOpen(!open);
  };
  return slot && createPortal(
    <div className="lamp" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {open && <div className="helps-back" onClick={() => setOpen(false)} />}
      <button className="icon-btn" aria-label="مساعدة" aria-expanded={open} onClick={toggle}><Icon name="lamp" size={26} /></button>
      {open && <div className="helps" role="group" aria-label="المساعدات" onClick={() => setOpen(false)}><h2>بدك مساعدة؟</h2>{children}</div>}
    </div>,
    slot,
  );
}

// كل مساعدة: اسمها، شو بتعمل (about)، وزر واحد عليه سعرها
export function HelpButton({ icon, cost, about, children, ...rest }) {
  return (
    <button className="help" aria-label={`${children}، بـ${cost} زمردة وقلب`} {...rest}>
      <Icon name={icon} size={26} />
      <span className="help-text"><b>{children}</b><small>{about}</small></span>
      <span className="help-price">{cost}<Gem size={19} /><i>+</i>1<Heart size={19} /></span>
    </button>
  );
}
