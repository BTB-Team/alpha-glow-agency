import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function CustomCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    const points = [];
    const maxPoints = 20;
    let currentPos = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const handlePointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      currentPos = { x: e.clientX, y: e.clientY };
      points.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (points.length > maxPoints) {
        points.shift();
      }
    };

    const handleMouseLeave = () => {
      points.length = 0;
      currentPos = null;
    };

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const isDark = document.documentElement.classList.contains('dark');
      const rgb = isDark ? '56, 189, 248' : '33, 54, 104';

      for (let i = points.length - 1; i >= 0; i -= 1) {
        points[i].life -= 0.06;
        if (points[i].life <= 0) {
          points.splice(i, 1);
        }
      }

      if (points.length > 0 && currentPos) {
        // اتصال آخرین نقطه دقیقاً به نوک فعلی کرسر برای حذف هرگونه فاصله
        const head = points[points.length - 1];
        head.x = currentPos.x;
        head.y = currentPos.y;

        if (points.length > 1) {
          for (let i = 1; i < points.length; i += 1) {
            const p0 = points[i - 1];
            const p1 = points[i];
            const progress = i / points.length;
            // شفافیت بیشتر برای حس لطیف و شیشه‌ای
            const alpha = progress * p1.life * (isDark ? 0.42 : 0.3);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            // ضخامت بیشتر که به سمت دم باریک می‌شود
            ctx.lineWidth = Math.max(1, progress * 6.5);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
        }

        // نقطه شروع دنباله دقیقاً روی نوک کرسر
        ctx.beginPath();
        ctx.arc(currentPos.x, currentPos.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(head.life * (isDark ? 0.55 : 0.42)).toFixed(3)})`;
        ctx.shadowColor = `rgba(${rgb}, 0.45)`;
        ctx.shadowBlur = isDark ? 8 : 5;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99992,
        pointerEvents: 'none',
      }}
    />,
    document.body
  );
}