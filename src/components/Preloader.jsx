import React, { useEffect, useRef, useState } from 'react';
import KemLogo from './KemLogo';
import { PreloaderShader } from './KemShaders';

/**
 * Preloader hoc tinh than grids.obys.agency:
 * - Nen navy dung mau logo Kem (#1E3A8A) + lop shader lua Satin.
 * - Khong bo dem, khong thanh tien do.
 * - Logo "kem" lo net an tuong giua man hinh kem vong sang lan toa,
 *   sau do BAY MUOT theo quy dao cong len dau chinh xac vao vi tri logo tren Navigation Bar.
 */
export default function Preloader({ navLogoRef, onDone }) {
  const [phase, setPhase] = useState('enter'); // enter -> fly -> done
  const flightRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onDone();
      return undefined;
    }

    let anim = null;
    let finishTimer = null;

    // Sau 1380ms lo net va dung o giua man hinh (+0,5s), tinh toa do that va cho logo bay cong cham muot len Navbar
    const flyTimer = setTimeout(() => {
      const sourceEl = flightRef.current;
      const targetEl = navLogoRef?.current;

      setPhase('fly');

      if (sourceEl && targetEl) {
        const srcRect = sourceEl.getBoundingClientRect();
        const dstRect = targetEl.getBoundingClientRect();

        if (dstRect.width > 0 && srcRect.width > 0) {
          const dx = dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
          const dy = dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);
          const endScale = dstRect.height / srcRect.height;

          // Diem uon quy dao cong mem mai (nhac len tren va nghieng nhe truoc khi dap em)
          const midX = dx * 0.42;
          const midY = dy * 0.72 - 28;
          const midScale = 1 - (1 - endScale) * 0.48;

          anim = sourceEl.animate(
            [
              {
                transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)',
                offset: 0
              },
              {
                transform: `translate3d(${midX}px, ${midY}px, 0) scale(${midScale}) rotate(-4deg)`,
                offset: 0.48
              },
              {
                transform: `translate3d(${dx}px, ${dy}px, 0) scale(${endScale}) rotate(0deg)`,
                offset: 1
              }
            ],
            {
              duration: 1450,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'forwards'
            }
          );

          anim.onfinish = () => {
            setPhase('done');
            onDone();
          };
          return;
        }
      }

      finishTimer = setTimeout(() => {
        setPhase('done');
        onDone();
      }, 1300);
    }, 1380);

    return () => {
      clearTimeout(flyTimer);
      clearTimeout(finishTimer);
      if (anim) anim.cancel();
    };
  }, [navLogoRef, onDone]);

  if (phase === 'done') return null;

  return (
    <div className={`kem-preloader kem-preloader--${phase}`} aria-hidden="true">
      <div className="kem-preloader-backdrop">
        <PreloaderShader />
      </div>

      <div className="kem-preloader-stage">
        <div ref={flightRef} className="kem-preloader-flight">
          <div className="kem-preloader-logo-inner">
            <div className="kem-preloader-ring" />
            <div className="kem-preloader-aura" />
            <KemLogo color="#F8FAFC" height={96} className="kem-preloader-logo" />
          </div>
        </div>
      </div>
    </div>
  );
}
