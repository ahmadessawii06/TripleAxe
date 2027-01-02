// شخصيات اللعبة. السكن بـ public/images/hero/<id>.png (64×64). plain: السكن بدون طبقة ثانية. أحمد هو اللي بيسأل وبيمشي عالخريطة
export const HEROES = [
  { id: 'amer', name: 'عامر', skin: { plain: true, feathers: true } },
  { id: 'ahmad', name: 'أحمد', skin: { slim: true, cosmetics: true } },
  { id: 'akram', name: 'أكرم', skin: { ball: true } },
];
export const nameOfHero = (id) => HEROES.find((h) => h.id === id)?.name ?? '';
