import React, { useEffect, useRef, useState } from 'react';

/* Authentic Rojel Nigeria Limited Split-Panel Serif R Logo Mark */
export function RojelLogo({ dark = false, compact = false }) {
  const ink = dark ? '#FFFFFF' : '#1E1E1E';
  const sub = dark ? '#F5C400' : '#52525B';
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: compact ? 10 : 12 }}>
      <svg
        width={compact ? 36 : 42}
        height={compact ? 36 : 42}
        viewBox="0 0 42 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="42" height="42" fill="#F5C400" />
        <rect x="3" y="3" width="36" height="36" fill="#141417" />
        <rect x="21" y="5" width="16" height="32" fill="#F5C400" />
        <path
          d="M11 10H21V13.2H17.5V20.5H21V23.3H17.5V31H21V33.5H11V31H13.8V13.2H11V10Z"
          fill="#FFFFFF"
        />
        <path
          d="M21 10H25.2C29.4 10 32.2 12.1 32.2 15.8C32.2 18.7 30.3 20.8 27.3 21.6L32.8 31H35V33.5H29.4L23.5 23.3H21V20.5H24.6C27.2 20.5 28.6 18.9 28.6 16.4C28.6 14 27.1 12.7 24.4 12.7H21V10Z"
          fill="#141417"
        />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05, textAlign: 'left' }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: compact ? 16 : 19,
            letterSpacing: '0.03em',
            color: ink,
          }}
        >
          ROJEL NIG. LTD
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            fontSize: compact ? 8 : 9,
            letterSpacing: '0.13em',
            color: sub,
            marginTop: 2,
          }}
        >
          ENGINEERS • MANUFACTURERS • MERCHANTS
        </span>
      </div>
    </div>
  );
}

/* Neo-Brutalist Construction Brick & Masonry Framing Pillar (Hero & Footer Bookend) */
export function SteelBracket({ side = 'left', className = '', id, lightStroke = false }) {
  const stroke = lightStroke ? '#FFFFFF' : '#1E1E1E';
  const mirror = side === 'right' ? 'translate(120 0) scale(-1 1)' : undefined;

  // 8 courses of authentic running-bond interlocking masonry bricks
  const courses = [
    // Top cap course (wide)
    { y: 12, bricks: [{ x: 8, w: 62, fill: '#F5C400' }, { x: 70, w: 42, fill: '#FFE7A5' }] },
    // Course 2 (staggered)
    { y: 56, bricks: [{ x: 8, w: 34, fill: '#E2B000' }, { x: 42, w: 50, fill: '#F5C400' }] },
    // Course 3
    { y: 100, bricks: [{ x: 8, w: 56, fill: '#F5C400' }, { x: 64, w: 22, fill: '#FFE7A5' }] },
    // Course 4
    { y: 144, bricks: [{ x: 8, w: 28, fill: '#FFE7A5' }, { x: 36, w: 54, fill: '#E2B000' }] },
    // Course 5
    { y: 188, bricks: [{ x: 8, w: 52, fill: '#F5C400' }, { x: 60, w: 26, fill: '#E2B000' }] },
    // Course 6
    { y: 232, bricks: [{ x: 8, w: 32, fill: '#E2B000' }, { x: 40, w: 50, fill: '#F5C400' }] },
    // Course 7
    { y: 276, bricks: [{ x: 8, w: 58, fill: '#F5C400' }, { x: 66, w: 28, fill: '#FFE7A5' }] },
    // Bottom foundation course (wide)
    { y: 320, bricks: [{ x: 8, w: 40, fill: '#E2B000' }, { x: 48, w: 64, fill: '#F5C400' }] },
  ];

  return (
    <svg
      id={id}
      className={className}
      width="120"
      height="376"
      viewBox="0 0 120 376"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g transform={mirror}>
        {courses.map((row, rIdx) =>
          row.bricks.map((b, bIdx) => (
            <g key={`${rIdx}-${bIdx}`}>
              <rect
                x={b.x}
                y={row.y}
                width={b.w}
                height="44"
                rx="5"
                fill={b.fill}
                stroke={stroke}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Subtle top highlight bevel on each brick */}
              <line
                x1={b.x + 8}
                y1={row.y + 10}
                x2={b.x + b.w - 8}
                y2={row.y + 10}
                stroke="rgba(255,255,255,0.48)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Masonry frog/texture detail */}
              <line
                x1={b.x + 10}
                y1={row.y + 32}
                x2={b.x + Math.max(14, b.w - 14)}
                y2={row.y + 32}
                stroke="rgba(30,30,30,0.22)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          ))
        )}
      </g>
    </svg>
  );
}

/* Interactive True CSS 3D 6-Face Rojel Emblem Cube (Drag to Spin!) */
export function InteractiveRojelCube() {
  const [rot, setRot] = useState({ x: -20, y: 32 });
  const dragRef = useRef({ active: false, x: 0, y: 0, vx: 0.45, vy: 0 });

  useEffect(() => {
    let rafId;
    const tick = () => {
      if (!dragRef.current.active) {
        setRot((r) => ({
          x: r.x + dragRef.current.vy,
          y: r.y + dragRef.current.vx,
        }));
        dragRef.current.vy *= 0.94;
        dragRef.current.vx = dragRef.current.vx * 0.96 + 0.35 * 0.04;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current.active = true;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    dragRef.current.vx = dx * 0.45;
    dragRef.current.vy = -dy * 0.35;
    setRot((r) => ({ x: r.x - dy * 0.6, y: r.y + dx * 0.6 }));
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className="cube-dock"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      title="Drag to spin 3D Rojel cube"
    >
      <div
        className="cube-3d"
        style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
      >
        <div className="cube-face front">
          <svg width="66" height="66" viewBox="0 0 42 42" fill="none">
            <rect width="42" height="42" fill="#F5C400" />
            <rect x="3" y="3" width="36" height="36" fill="#141417" />
            <rect x="21" y="5" width="16" height="32" fill="#F5C400" />
            <path d="M11 10H21V13.2H17.5V20.5H21V23.3H17.5V31H21V33.5H11V31H13.8V13.2H11V10Z" fill="#FFFFFF" />
            <path
              d="M21 10H25.2C29.4 10 32.2 12.1 32.2 15.8C32.2 18.7 30.3 20.8 27.3 21.6L32.8 31H35V33.5H29.4L23.5 23.3H21V20.5H24.6C27.2 20.5 28.6 18.9 28.6 16.4C28.6 14 27.1 12.7 24.4 12.7H21V10Z"
              fill="#141417"
            />
          </svg>
        </div>
        <div className="cube-face back">EPC 17+</div>
        <div className="cube-face right">CIVIL</div>
        <div className="cube-face left">STEEL</div>
        <div className="cube-face top">ROJEL</div>
        <div className="cube-face bottom">NIG. LTD</div>
      </div>
      <div className="cube-caption">ROJEL 3D</div>
    </div>
  );
}

/* Custom Architectural CAD Engineering Schematics (6 Distinct Disciplines) */
export function EngineeringCadSvg({ type = 'bridge' }) {
  const grid = (
    <path
      d="M0 40H360M0 80H360M0 120H360M0 160H360M60 0V220M120 0V220M180 0V220M240 0V220M300 0V220"
      stroke="#2D2D36"
      strokeWidth="1"
    />
  );

  if (type === 'oilpad') {
    return (
      <svg viewBox="0 0 360 220" fill="none" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="#141417" />
        {grid}
        <rect x="24" y="164" width="312" height="18" fill="#2A2A32" stroke="#F5C400" strokeWidth="2.5" />
        <path
          d="M92 164L118 36H134L160 164M100 124H152M108 86H144M100 124L144 86M152 124L108 86M92 164L152 124M160 164L100 124"
          stroke="#F5C400"
          strokeWidth="2.4"
        />
        <rect x="206" y="76" width="110" height="48" rx="6" fill="#202027" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M224 124V164M261 124V164M298 124V164" stroke="#F5C400" strokeWidth="3.2" />
        <path d="M160 144H206" stroke="#10B981" strokeWidth="3" />
        <circle cx="126" cy="34" r="5" fill="#10B981" />
        <text x="24" y="26" fill="#F5C400" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700">
          CAD // SWAMP DRILLING PAD &amp; OVERHEAD RESERVOIR
        </text>
      </svg>
    );
  }

  if (type === 'marine') {
    return (
      <svg viewBox="0 0 360 220" fill="none" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="#141417" />
        {grid}
        <path
          d="M12 152Q56 142 100 152T188 152T276 152T348 152"
          stroke="#10B981"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M12 166Q56 158 100 166T188 166T276 166T348 166"
          stroke="#10B981"
          strokeOpacity="0.45"
          strokeWidth="2"
          fill="none"
        />
        <rect x="92" y="68" width="174" height="34" fill="#202027" stroke="#F5C400" strokeWidth="2.5" />
        <path
          d="M112 102L98 194M246 102L260 194M112 102L252 148M246 102L106 148M106 148L260 194M252 148L98 194"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path d="M222 68L304 28L290 68" stroke="#F5C400" strokeWidth="2.5" />
        <path d="M32 178H106L128 102" stroke="#F5C400" strokeWidth="3" strokeDasharray="6 4" />
        <text x="24" y="26" fill="#F5C400" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700">
          CAD // OFFSHORE STEEL JACKET &amp; FLOW-LINES
        </text>
      </svg>
    );
  }

  if (type === 'factory') {
    return (
      <svg viewBox="0 0 360 220" fill="none" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="#141417" />
        {grid}
        <path d="M30 176V96L86 68V96L142 68V96L198 68V176H30Z" fill="#202027" stroke="#F5C400" strokeWidth="2.5" />
        <rect x="218" y="42" width="106" height="134" fill="#26262F" stroke="#FFFFFF" strokeWidth="2.5" />
        <path
          d="M234 62H308M234 84H308M234 106H308M234 128H308M234 150H308"
          stroke="#F5C400"
          strokeWidth="2"
        />
        <path d="M18 176H342" stroke="#FFFFFF" strokeWidth="3" />
        <text x="24" y="26" fill="#F5C400" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700">
          CAD // INDUSTRIAL PLANT &amp; HIGH-RISE TOWER
        </text>
      </svg>
    );
  }

  if (type === 'waste') {
    return (
      <svg viewBox="0 0 360 220" fill="none" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="#141417" />
        {grid}
        <circle cx="110" cy="124" r="46" fill="#202027" stroke="#10B981" strokeWidth="2.8" />
        <circle cx="110" cy="124" r="24" stroke="#F5C400" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx="242" cy="124" r="46" fill="#202027" stroke="#F5C400" strokeWidth="2.8" />
        <circle cx="242" cy="124" r="24" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M156 124H196M110 78V54H242V78" stroke="#10B981" strokeWidth="3" />
        <text x="24" y="26" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700">
          CAD // WASTE TREATMENT &amp; SPILL CONTAINMENT
        </text>
      </svg>
    );
  }

  if (type === 'hydraulic') {
    return (
      <svg viewBox="0 0 360 220" fill="none" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="220" fill="#141417" />
        {grid}
        <path d="M36 184L118 64H162L218 184H36Z" fill="#26262F" stroke="#F5C400" strokeWidth="2.8" />
        <path d="M162 92H334M176 118H334M192 144H334" stroke="#10B981" strokeWidth="2.4" />
        <path d="M18 184H344" stroke="#FFFFFF" strokeWidth="3" />
        <text x="24" y="26" fill="#F5C400" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700">
          CAD // CONCRETE RETAINING DAM &amp; HYDRAULICS
        </text>
      </svg>
    );
  }

  // Default: Cable-Stayed Highway & Concrete Bridge
  return (
    <svg viewBox="0 0 360 220" fill="none" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="220" fill="#141417" />
      {grid}
      <path d="M14 148H346" stroke="#F5C400" strokeWidth="5" />
      <path d="M14 156H346" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
      <rect x="100" y="48" width="12" height="148" fill="#2A2A32" stroke="#F5C400" strokeWidth="2" />
      <rect x="248" y="48" width="12" height="148" fill="#2A2A32" stroke="#F5C400" strokeWidth="2" />
      <path
        d="M106 58L32 148M106 76L56 148M106 94L78 148M106 58L180 148M106 76L156 148M106 94L132 148"
        stroke="#F5C400"
        strokeWidth="1.5"
      />
      <path
        d="M254 58L180 148M254 76L204 148M254 94L228 148M254 58L328 148M254 76L304 148M254 94L282 148"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="1.4"
      />
      <circle cx="106" cy="52" r="4.5" fill="#F5C400" />
      <circle cx="254" cy="52" r="4.5" fill="#F5C400" />
      <text x="24" y="26" fill="#F5C400" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700">
        CAD // HIGHWAY &amp; CONCRETE BRIDGE ELEVATION
      </text>
    </svg>
  );
}
