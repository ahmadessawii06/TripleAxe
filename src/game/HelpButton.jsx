import { Gem, Icon } from './Icon';

// زر مساعدة صغير على جنب: label الاسم المختصر، وchildren الشرح الكامل لقارئ الشاشة
export function HelpButton({ icon, cost, label, children, ...rest }) {
  return (
    <button className="help" aria-label={`${children}، بـ${cost} زمردة`} {...rest}>
      <Icon name={icon} size={18} /><span>{label}</span><b><Gem size={15} />{cost}</b>
    </button>
  );
}
