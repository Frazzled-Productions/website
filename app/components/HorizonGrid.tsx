'use client';
import { useEffect, useRef } from 'react';

import { DR, GRID, buildCycle, isOffCanvas, type Cycle } from '../lib/horizon-cycle';
import { REDUCED_MOTION_QUERY } from '../lib/reduced-motion';

const SPEED = 2.5; // cycle base px per frame

export function HorizonGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resize() {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    // Reduced motion (#68): one still frame of the grid, redrawn on resize, and no light cycle.
    const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

    const startMs = performance.now();
    let animId = 0;
    let scheduleId: ReturnType<typeof setTimeout>;
    let cycle: Cycle | null = null;
    const hasMouse = !window.matchMedia('(hover: none)').matches;

    function spawnCycle() {
      if (!canvas) return;
      cycle = buildCycle(canvas.width, canvas.height, (performance.now() - startMs) * DR);
    }

    function scheduleCycle(delay: number) {
      scheduleId = setTimeout(spawnCycle, delay);
    }

    if (hasMouse && !reduceMotion) scheduleCycle(3000);

    function draw(timestamp: number) {
      if (!canvas || !ctx) return;
      const elapsed = timestamp - startMs;
      const drift = elapsed * DR;
      const phase = drift % GRID;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Horizontal grid lines - same clock as cycle drift, guaranteed sync
      ctx.strokeStyle = 'rgba(123, 47, 255, 0.7)';
      ctx.lineWidth = 1;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      for (let y = phase - GRID; y <= canvas.height + GRID; y += GRID) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
      }
      ctx.stroke();

      // Vertical grid lines
      ctx.strokeStyle = 'rgba(123, 47, 255, 0.4)';
      ctx.beginPath();
      for (let x = 0; x <= canvas.width + GRID; x += GRID) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
      ctx.stroke();

      // Cycle update
      if (cycle) {
        const { pos, waypoints, trail } = cycle;
        const drawnY = pos.y + drift;

        if (isOffCanvas(drawnY, canvas.height)) {
          cycle = null;
          if (hasMouse) scheduleCycle(8000 + Math.random() * 6000);
        } else {
          const target = waypoints[cycle.wpIdx];
          const dx = target.x - pos.x;
          const dy = target.y - pos.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist <= SPEED) {
            pos.x = target.x;
            pos.y = target.y;
            trail.push({ ...pos });
            cycle.wpIdx++;
            if (cycle.wpIdx >= waypoints.length) {
              cycle = null;
              if (hasMouse) scheduleCycle(8000 + Math.random() * 6000);
            }
          } else {
            pos.x += (dx / dist) * SPEED;
            pos.y += (dy / dist) * SPEED;
            trail.push({ ...pos });
          }
          if (trail.length > 500) trail.shift();
        }
      }

      // Cycle draw - all trail Y offsets by same drift, keeping shape correct
      if (cycle && cycle.trail.length > 1) {
        const { trail, pos } = cycle;

        ctx.beginPath();
        ctx.moveTo(trail[0].x, trail[0].y + drift);
        for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y + drift);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 12;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(trail[0].x, trail[0].y + drift);
        for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y + drift);
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 5;
        ctx.stroke();

        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y + drift, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (!reduceMotion) animId = requestAnimationFrame(draw);
    }

    function onResize() {
      resize();
      if (reduceMotion) {
        cancelAnimationFrame(animId);
        animId = requestAnimationFrame(() => draw(startMs));
      }
    }
    window.addEventListener('resize', onResize);

    animId = requestAnimationFrame(reduceMotion ? () => draw(startMs) : draw);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(scheduleId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full"
      style={{
        transform: 'perspective(300px) rotateX(65deg)',
        transformOrigin: 'top center',
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 50%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 50%)',
      }}
    />
  );
}
