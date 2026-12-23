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
    const particles = [];
    const ripples = [];
    let lastSpawnTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // ساخت ذرات به‌صورت هاله‌ای در اطراف موس (نه روی یک خط)
    const spawnFairyDust = (x, y, isBurst = false) => {
      const spreadAngle = Math.random() * Math.PI * 2;
      // شعاع پخش هاله‌ای اطراف کرسر (بین ۶ تا ۳۴ پیکسل)
      const spreadDist = isBurst ? Math.random() * 8 : 6 + Math.random() * 28;
      const startX = x + Math.cos(spreadAngle) * spreadDist;
      const startY = y + Math.sin(spreadAngle) * spreadDist;

      const moveAngle = Math.random() * Math.PI * 2;
      const speed = isBurst ? 0.8 + Math.random() * 1.6 : 0.12 + Math.random() * 0.4;

      particles.push({
        x: startX,
        y: startY,
        vx: Math.cos(moveAngle) * speed,
        vy: isBurst ? Math.sin(moveAngle) * speed : 0.18 + Math.random() * 0.42,
        size: isBurst ? 2.6 + Math.random() * 2.4 : 2.0 + Math.random() * 2.6,
        isStar: Math.random() > 0.35, // ستاره چهارپر یا نقطه درخشان
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.07,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.18 + Math.random() * 0.16,
        swayOffset: Math.random() * Math.PI * 2,
        colorIndex: Math.floor(Math.random() * 3),
        life: 1,
        decay: isBurst ? 0.02 + Math.random() * 0.014 : 0.016 + Math.random() * 0.014,
      });

      if (particles.length > 90) {
        particles.shift();
      }
    };

    const drawSparkle = (x, y, size, rotation) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      const inner = size * 0.26;
      for (let i = 0; i < 8; i += 1) {
        const r = i % 2 === 0 ? size : inner;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const handleMouseMove = (e) => {
      const now = performance.now();
      // در هر حرکت، ۲ ذره در نقاط مختلف هاله اطراف موس ساخته می‌شود
      if (now - lastSpawnTime > 22) {
        spawnFairyDust(e.clientX, e.clientY, false);
        spawnFairyDust(e.clientX, e.clientY, false);
        lastSpawnTime = now;
      }
    };

    const handleMouseDown = (e) => {
      // موج کلیک
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: 42,
        life: 1,
      });

      // پخش شدن ذرات درخشان هنگام کلیک
      for (let i = 0; i < 8; i += 1) {
        spawnFairyDust(e.clientX, e.clientY, true);
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const isDark = document.documentElement.classList.contains('dark');
      const darkPalette = ['255, 255, 255', '186, 230, 253', '125, 211, 252'];
      const lightPalette = ['12, 24, 54', '37, 99, 235', '14, 165, 233'];
      const palette = isDark ? darkPalette : lightPalette;

      // ۱. رسم موج‌های کلیک
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.14;
        r.life -= 0.04;

        if (r.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }

        const rippleRgb = isDark ? '125, 211, 252' : '33, 54, 104';
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rippleRgb}, ${(r.life * (isDark ? 0.6 : 0.4)).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // ۲. رسم هاله‌ی گرد پریان
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.twinklePhase += p.twinkleSpeed;
        p.vy += 0.016; // ریزش آرام به سمت پایین
        p.vx *= 0.985;
        p.x += p.vx + Math.sin(p.twinklePhase + p.swayOffset) * 0.22;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const twinkle = 0.5 + 0.5 * Math.sin(p.twinklePhase);
        const alpha = p.life * twinkle * (isDark ? 0.95 : 0.78);
        const rgb = palette[p.colorIndex];
        const currentSize = p.size * (0.45 + 0.55 * p.life);

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.shadowColor = `rgba(${rgb}, ${(alpha * 0.9).toFixed(3)})`;
        ctx.shadowBlur = isDark ? 10 : 5;

        if (p.isStar) {
          drawSparkle(p.x, p.y, currentSize * 1.6, p.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentSize * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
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