import { useEffect, useRef } from "react";

// Points on a slowly turning 3D sphere, drawn with perspective
export default function Background() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const points = Array.from({ length: 240 }, (_, n) => {
      const y = 1 - (n / 239) * 2, r = Math.sqrt(1 - y * y), a = n * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    let frame, mx = 0, my = 0;
    const move = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const draw = (t) => {
      const w = (c.width = c.clientWidth), h = (c.height = c.clientHeight);
      const turn = (still ? 0 : t * 0.00015) + mx, tilt = 0.4 + my;
      const size = Math.max(w, h) * 0.45;
      const flat = points.map(([x, y, z]) => {
        const x1 = x * Math.cos(turn) - z * Math.sin(turn), z1 = x * Math.sin(turn) + z * Math.cos(turn);
        const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
        const p = 2.6 / (2.6 + z2);
        return [w / 2 + x1 * size * p, h / 2 + y1 * size * p, p];
      });
      flat.forEach(([x, y, p], n) => {
        g.fillStyle = `hsla(${190 + (n % 90)}, 90%, 70%, ${Math.max(0.15, p - 0.55)})`;
        g.beginPath(); g.arc(x, y, p * p * 1.8, 0, 7); g.fill();
        for (const step of [8, 13]) {
          const q = flat[n + step];
          if (!q) continue;
          g.strokeStyle = `rgba(130,160,255,${Math.max(0.03, (p - 0.7) * 0.3)})`;
          g.beginPath(); g.moveTo(x, y); g.lineTo(q[0], q[1]); g.stroke();
        }
      });
      if (!still) frame = requestAnimationFrame(draw);
    };
    addEventListener("pointermove", move);
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); removeEventListener("pointermove", move); };
  }, []);
  return <canvas ref={ref} className="space" aria-hidden="true" />;
}
