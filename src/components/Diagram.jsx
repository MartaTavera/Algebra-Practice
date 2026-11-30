// Simple SVG diagrams driven by question data.
const frame = { width: "100%", maxWidth: 420, display: "block", margin: "0 auto 16px", background: "#fff", borderRadius: 8 };
const text = { fontSize: 17, fill: "#1e293b", textAnchor: "middle", dominantBaseline: "middle" };
const line = { fill: "none", stroke: "#1e293b", strokeWidth: 2 };
const rad = degrees => (degrees * Math.PI) / 180;

function Rectangle({ top, side, inside }) {
  return (
    <svg viewBox="0 0 360 180" style={frame} role="img" aria-label={`Rectangle with sides ${top} and ${side}`}>
      <rect x="50" y="40" width="220" height="110" {...line} />
      <text x="160" y="22" {...text}>{top}</text>
      <text x="315" y="95" {...text}>{side}</text>
      {inside && <text x="160" y="95" {...text}>{inside}</text>}
    </svg>
  );
}

// angles: drawn sizes in degrees [bottom left, bottom right, top]
function Triangle({ angles, labels }) {
  const [left, right] = angles.map(rad);
  const base = 260;
  const apexX = (base * Math.tan(right)) / (Math.tan(left) + Math.tan(right));
  const height = apexX * Math.tan(left);
  const scale = Math.min(1, 160 / height);
  const x0 = 180 - (base * scale) / 2;
  const A = [x0, 190];
  const B = [x0 + base * scale, 190];
  const T = [x0 + apexX * scale, 190 - height * scale];
  const centre = [(A[0] + B[0] + T[0]) / 3, (A[1] + B[1] + T[1]) / 3];
  const inside = (p, t) => ({ x: p[0] + (centre[0] - p[0]) * t, y: p[1] + (centre[1] - p[1]) * t });
  return (
    <svg viewBox="0 0 360 210" style={frame} role="img" aria-label={`Triangle with angles ${labels.join(", ")}`}>
      <polygon points={[A, B, T].join(" ")} {...line} />
      {[A, B, T].map((p, i) => <text key={i} {...inside(p, 0.42)} {...text}>{labels[i]}</text>)}
    </svg>
  );
}

// angles: drawn sizes in degrees, anticlockwise from the horizontal, totalling 360
function PointAngles({ angles, labels }) {
  const starts = angles.map((_, i) => angles.slice(0, i).reduce((sum, v) => sum + v, 0));
  const at = (degrees, r) => ({ x: 180 + r * Math.cos(rad(degrees)), y: 120 - r * Math.sin(rad(degrees)) });
  return (
    <svg viewBox="0 0 360 240" style={frame} role="img" aria-label={`Angles around a point: ${labels.join(", ")}`}>
      {starts.map(s => <line key={s} x1="180" y1="120" x2={at(s, 105).x} y2={at(s, 105).y} {...line} />)}
      <circle cx="180" cy="120" r="3.5" fill="#1e293b" />
      {angles.map((size, i) => <text key={i} {...at(starts[i] + size / 2, 62)} {...text}>{labels[i]}</text>)}
    </svg>
  );
}

const KINDS = { rectangle: Rectangle, triangle: Triangle, point: PointAngles };

export function Diagram({ kind, ...props }) {
  const Shape = KINDS[kind];
  return <Shape {...props} />;
}
