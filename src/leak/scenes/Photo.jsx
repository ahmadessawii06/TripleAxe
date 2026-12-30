import '../styles/photo.css';

export function Photo({ step }) {
  return (
    <>
      <div className={`leak-photo ${step >= 1 ? 'on' : ''}`}><img src="/images/leak/2.png" alt="صورة مشوشة" /></div>
      <p key={step}>{step >= 3 ? 'اللي بعرف شو فيها، يسكت' : step >= 2 ? 'هاي الصورة ما كان لازم تطلع' : ''}</p>
    </>
  );
}
