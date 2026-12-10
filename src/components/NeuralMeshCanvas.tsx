import { useEffect, useRef } from 'react';

interface NeuralMeshCanvasProps {
  theme: 'dark' | 'light';
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulseOffset: number;
}

interface DataPacket {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export function NeuralMeshCanvas({ theme }: NeuralMeshCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let nodes: NodePoint[] = [];
    let packets: DataPacket[] = [];
    const ripples: Ripple[] = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const LINK_DIST = 145;
    const MOUSE_DIST = 190;

    function initNodes() {
      const count = Math.min(68, Math.max(30, Math.floor((width * height) / 14500)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        radius: Math.random() * 1.6 + 1.4,
        pulseOffset: Math.random() * Math.PI * 2,
      }));
      packets = [];
    }

    function resize() {
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    }

    function handleMouseMove(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        mouse.x = x;
        mouse.y = y;
        mouse.active = true;
      } else {
        mouse.active = false;
      }
    }

    function handleClick(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        ripples.push({ x, y, radius: 6, alpha: 0.55 });
      }
    }

    function spawnPacket() {
      if (packets.length >= 14 || nodes.length < 2) return;
      const fromIdx = Math.floor(Math.random() * nodes.length);
      const a = nodes[fromIdx];
      let bestIdx = -1;
      let bestDist = LINK_DIST;
      for (let j = 0; j < nodes.length; j++) {
        if (j === fromIdx) continue;
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < bestDist && d > 35) {
          bestDist = d;
          bestIdx = j;
        }
      }
      if (bestIdx !== -1) {
        packets.push({
          fromIdx,
          toIdx: bestIdx,
          progress: 0,
          speed: 0.015 + Math.random() * 0.018,
        });
      }
    }

    const palette =
      theme === 'dark'
        ? {
            node: '139, 92, 246', // electric violet
            nodeAlt: '34, 211, 238', // cyan rim accent
            line: '139, 92, 246',
            mouseLine: '167, 139, 250', // soft violet glow
            packet: '#c4b5fd',
            packetGlow: 'rgba(139, 92, 246, 0.9)',
          }
        : {
            node: '124, 58, 237',
            nodeAlt: '8, 145, 178',
            line: '124, 58, 237',
            mouseLine: '109, 40, 217',
            packet: '#7c3aed',
            packetGlow: 'rgba(124, 58, 237, 0.6)',
          };

    let frame = 0;

    function draw() {
      if (!ctx) return;
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      // Move nodes
      if (!prefersReducedMotion) {
        for (const n of nodes) {
          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < MOUSE_DIST && dist > 1) {
              const force = ((MOUSE_DIST - dist) / MOUSE_DIST) * 0.018;
              n.vx += (dx / dist) * force;
              n.vy += (dy / dist) * force;
            }
          }

          // Gentle velocity damping
          n.vx *= 0.992;
          n.vy *= 0.992;

          // Keep slight ambient drift
          const speed = Math.hypot(n.vx, n.vy);
          if (speed < 0.22) {
            n.vx += (Math.random() - 0.5) * 0.04;
            n.vy += (Math.random() - 0.5) * 0.04;
          } else if (speed > 1.35) {
            n.vx = (n.vx / speed) * 1.35;
            n.vy = (n.vy / speed) * 1.35;
          }

          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0) {
            n.x = 0;
            n.vx *= -1;
          } else if (n.x > width) {
            n.x = width;
            n.vx *= -1;
          }
          if (n.y < 0) {
            n.y = 0;
            n.vy *= -1;
          } else if (n.y > height) {
            n.y = height;
            n.vy *= -1;
          }
        }
      }

      // Draw edges between nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * (theme === 'dark' ? 0.24 : 0.16);
            ctx.strokeStyle = `rgba(${palette.line}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Draw magnetic links to cursor
        if (mouse.active) {
          const mDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (mDist < MOUSE_DIST) {
            const alpha = (1 - mDist / MOUSE_DIST) * (theme === 'dark' ? 0.45 : 0.3);
            ctx.strokeStyle = `rgba(${palette.mouseLine}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      // Spawn and draw animated data packets (telemetry pulses)
      if (!prefersReducedMotion && frame % 12 === 0) {
        spawnPacket();
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.progress += p.speed;
        if (p.progress >= 1) {
          packets.splice(i, 1);
          continue;
        }
        const a = nodes[p.fromIdx];
        const b = nodes[p.toIdx];
        if (!a || !b) {
          packets.splice(i, 1);
          continue;
        }
        const px = a.x + (b.x - a.x) * p.progress;
        const py = a.y + (b.y - a.y) * p.progress;

        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = palette.packetGlow;
        ctx.fillStyle = palette.packet;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw nodes with subtle breathing pulse
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.55 + 0.35 * Math.sin(frame * 0.03 + n.pulseOffset);
        const rgb = i % 3 === 0 ? palette.nodeAlt : palette.node;
        ctx.fillStyle = `rgba(${rgb}, ${(pulse * (theme === 'dark' ? 0.85 : 0.6)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw click radar ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 3.2;
        r.alpha *= 0.94;
        if (r.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${palette.mouseLine}, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(draw);
      }
    }

    resize();
    draw();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
