import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

/**
 * Cursor personalizado con estela de energía.
 * Solo se activa con mouse (puntero fino) y cuando no se pide movimiento reducido.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 380, damping: 28, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 380, damping: 28, mass: 0.5 });

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduce.matches);
    update();
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("cursor-fx");

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    const points: TrailPoint[] = [];
    let frame = 0;
    let running = false;
    let color = "";

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const point of points) point.life -= 0.045;
      while (points.length > 0 && (points[0]?.life ?? 0) <= 0) points.shift();
      ctx.lineCap = "round";
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1];
        const b = points[i];
        if (!a || !b) continue;
        // Un salto brusco (p. ej. al volver a la ventana) no dibuja una línea recta.
        if (Math.hypot(b.x - a.x, b.y - a.y) > 160) continue;
        ctx.globalAlpha = Math.max(0, b.life) * 0.7;
        ctx.lineWidth = 1 + b.life * 5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // El bucle se detiene solo cuando la estela se apaga: nada de trabajo en reposo.
      if (points.length > 0) frame = window.requestAnimationFrame(draw);
      else running = false;
    };

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      points.push({ x: event.clientX, y: event.clientY, life: 1 });
      if (points.length > 40) points.shift();
      const target = event.target instanceof Element ? event.target : null;
      setHovering(Boolean(target?.closest("a, button, input, [role='button'], label")));
      if (!running) {
        running = true;
        color = getComputedStyle(root).getPropertyValue("--primary").trim();
        frame = window.requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      root.classList.remove("cursor-fx");
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(frame);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <motion.span
        className="absolute left-0 top-0 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-primary shadow-glow"
        style={{ x, y }}
      />
      <motion.span
        className="absolute left-0 top-0 -ml-5 -mt-5 h-10 w-10 rounded-full border-2 border-primary/70"
        style={{ x: ringX, y: ringY }}
        animate={{ scale: hovering ? 1.6 : 1, opacity: hovering ? 0.9 : 0.5 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      />
    </div>
  );
}
