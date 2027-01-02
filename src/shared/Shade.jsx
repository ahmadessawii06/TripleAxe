import { useEffect, useState } from 'react';
import { artSrc } from '../data/levels';
import './shade.css';

const other = (ids, now) => {
  const rest = ids.filter((id) => id !== now);
  return rest[Math.floor(Math.random() * rest.length)] ?? now;
};

// خيال موب مفرّغ بضل يتغير: في إشي جوا، بس مين؟
export function Shade({ ids, every = 420 }) {
  const [id, setId] = useState(() => other(ids));
  useEffect(() => {
    const timer = setInterval(() => setId((now) => other(ids, now)), every);
    return () => clearInterval(timer);
  }, [ids, every]);
  return <img key={id} className="shade" src={artSrc(id)} alt="" draggable="false" />;
}
