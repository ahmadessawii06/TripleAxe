import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Start, TimeBar } from './Games';
import { DEEP, dealTubes, pour, sorted } from './gridTools';
import { Icon } from './Icon';
import { artSrc, nameOf, shuffle } from './levels';
import { playClip, sfx } from './sfx';
import './arcade.css';

// الألعاب الجديدة: شو بطلع؟ وصّل الأصوات، البرج، كم واحد شفت، الفرز السريع، القوس، رتّب البلوكات

function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => timers.current.push(setTimeout(fn, ms));
}
const Pic = ({ id, className = '' }) => <img className={`art art-${id[0]} ${className}`} src={artSrc(id)} alt="" draggable="false" />;
