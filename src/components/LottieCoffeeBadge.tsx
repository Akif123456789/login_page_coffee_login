import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';

const COFFEE_LOTTIE_DATA = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 90,
  w: 160,
  h: 160,
  nm: 'KuroKissaNeonCup',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'AquaRing',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [45] },
            { t: 45, s: [95] },
            { t: 90, s: [45] },
          ],
        },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0] },
            { t: 90, s: [360] },
          ],
        },
        p: { a: 0, k: [80, 80, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [128, 128] },
          nm: 'RingEllipse',
        },
        {
          ty: 'st',
          c: { a: 0, k: [0, 0.89, 0.99, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 3 },
          d: [
            { n: 'd', nm: 'dash', v: { a: 0, k: 26 } },
            { n: 'g', nm: 'gap', v: { a: 0, k: 14 } },
          ],
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'SteamLeft',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [0] },
            { t: 30, s: [90] },
            { t: 90, s: [0] },
          ],
        },
        r: { a: 0, k: [0] },
        p: {
          a: 1,
          k: [
            { t: 0, s: [68, 70, 0] },
            { t: 90, s: [72, 34, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'sh',
          ks: {
            a: 0,
            k: {
              i: [
                [0, 0],
                [-6, 4],
                [6, 4],
              ],
              o: [
                [6, -4],
                [6, -4],
                [0, 0],
              ],
              v: [
                [0, 10],
                [0, 0],
                [0, -10],
              ],
              c: false,
            },
          },
        },
        {
          ty: 'st',
          c: { a: 0, k: [1, 0.42, 0.1, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 4 },
          lc: 2,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'SteamRight',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [25] },
            { t: 45, s: [95] },
            { t: 90, s: [25] },
          ],
        },
        r: { a: 0, k: [0] },
        p: {
          a: 1,
          k: [
            { t: 0, s: [90, 68, 0] },
            { t: 45, s: [86, 44, 0] },
            { t: 90, s: [92, 68, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'sh',
          ks: {
            a: 0,
            k: {
              i: [
                [0, 0],
                [6, 4],
                [-6, 4],
              ],
              o: [
                [-6, -4],
                [-6, -4],
                [0, 0],
              ],
              v: [
                [0, 10],
                [0, 0],
                [0, -10],
              ],
              c: false,
            },
          },
        },
        {
          ty: 'st',
          c: { a: 0, k: [0, 0.89, 0.99, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 4 },
          lc: 2,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: 'CupBody',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: [0] },
        p: {
          a: 1,
          k: [
            { t: 0, s: [80, 96, 0] },
            { t: 45, s: [80, 92, 0] },
            { t: 90, s: [80, 96, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'rc',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [56, 38] },
          r: { a: 0, k: 10 },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [1, 0.42, 0.1, 1] },
          o: { a: 0, k: 100 },
        },
        {
          ty: 'st',
          c: { a: 0, k: [1, 0.71, 0.59, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 2 },
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};

export function LottieCoffeeBadge({ className = 'w-14 h-14' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: !reduced,
      autoplay: !reduced,
      animationData: COFFEE_LOTTIE_DATA,
    });
    return () => anim.destroy();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
    />
  );
}
