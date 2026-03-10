import { useEffect, useRef, useMemo } from 'react';

const Aurora = ({
  colorStops = ['#64748b', '#94a3b8', '#cbd5e1', '#94a3b8'],
  speed = 0.5,
  blur = 80,
  opacity = 0.3,
  className = '',
}) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  const gradientColors = useMemo(() => colorStops, [colorStops]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cacheW = 0, cacheH = 0;

    const updateDimensions = () => {
      const parent = canvas.parentElement || document.body;
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      cacheW = rect.width;
      cacheH = rect.height;

      canvas.width = cacheW * dpr;
      canvas.height = cacheH * dpr;
      ctx.scale(dpr, dpr);
    };

    const ro = new ResizeObserver(updateDimensions);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', updateDimensions);
    }
    updateDimensions();

    const animate = () => {
      timeRef.current += 0.01 * speed;
      const t = timeRef.current;

      const w = cacheW;
      const h = cacheH;

      // Clear canvas
      ctx.clearRect(0, 0, w, h);

      // Draw multiple flowing gradients
      for (let i = 0; i < 4; i++) {
        const phase = (t + i * 0.5) % (Math.PI * 2);
        const x = w * 0.5 + Math.sin(phase + i) * w * 0.3;
        const y = h * 0.3 + Math.cos(phase * 0.7 + i * 0.5) * h * 0.2;
        const radius = Math.max(w, h) * (0.4 + Math.sin(phase * 0.5) * 0.1);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, gradientColors[i % gradientColors.length] + '60');
        gradient.addColorStop(0.5, gradientColors[(i + 1) % gradientColors.length] + '30');
        gradient.addColorStop(1, 'transparent');

        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateDimensions);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gradientColors, speed]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        filter: `blur(${blur}px)`,
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export default Aurora;
