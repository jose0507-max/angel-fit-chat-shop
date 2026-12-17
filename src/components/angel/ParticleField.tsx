import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  warm: boolean;
}

/** Partículas de luz del hero. Se pausa fuera de pantalla y con movimiento reducido. */
export function ParticleField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frame = 0;
    let visible = true;
    let colors = { cool: "", warm: "" };

    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      colors = {
        cool: style.getPropertyValue("--volt").trim(),
        warm: style.getPropertyValue("--ember").trim(),
      };
    };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Menos partículas en pantallas pequeñas.
      const count = Math.round(Math.min(90, (width * height) / 16000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 2,
        speed: 0.15 + Math.random() * 0.5,
        drift: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.7,
      }));
      readColors();
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reduce) {
          p.y -= p.speed;
          p.x += p.drift;
          if (p.y < -5) {
            p.y = height + 5;
            p.x = Math.random() * width;
          }
        }
        ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(time / 900 + p.phase));
        ctx.fillStyle = p.warm ? colors.warm : colors.cool;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduce && visible) frame = window.requestAnimationFrame(draw);
    };

    setup();
    frame = window.requestAnimationFrame(draw);

    const observer = new IntersectionObserver(([entry]) => {
      const next = entry?.isIntersecting ?? true;
      if (next && !visible && !reduce) frame = window.requestAnimationFrame(draw);
      visible = next;
    });
    observer.observe(canvas);

    // Releer los colores cuando cambia el tema (clase en <html>).
    const themeObserver = new MutationObserver(() => {
      readColors();
      if (reduce) window.requestAnimationFrame(draw);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onResize = () => {
      setup();
      if (reduce) window.requestAnimationFrame(draw);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
