import { homePicture } from './homePicture';

// صورة الصفحة الرئيسية: شاشة طويلة أو قصيرة، نهار أو ليل
export function HomeArt({ night }) {
  return (
    <picture key={String(night)}>
      <source media="(max-height: 760px)" srcSet={homePicture(true, night)} />
      <img className="home-art" src={homePicture(false, night)} alt="" draggable="false" />
    </picture>
  );
}
