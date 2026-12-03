import { CELLS, CELL_COUNT, ROAD, ROAD_PATH, VIEWBOX } from "./track";
import styles from "./course.module.css";

type Pawn = { name: string; image: string; color: string; position: number };

const CROWD = ["#e63946", "#ffd166", "#118ab2", "#fff", "#222"];

function Grandstand({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={52} rx={6} fill="#b8b8b8" />
      {Array.from({ length: Math.floor(width / 18) * 3 }, (_, i) => (
        <circle
          key={i}
          cx={x + 11 + Math.floor(i / 3) * 18}
          cy={y + 11 + (i % 3) * 15}
          r={6}
          fill={CROWD[(i * 7) % CROWD.length]}
        />
      ))}
    </g>
  );
}

export default function Circuit({ pawns }: { pawns: Pawn[] }) {
  const [start0, start1] = CELLS[0].line;

  return (
    <svg className={styles.circuit} viewBox={VIEWBOX} role="img" aria-label="Circuit de course">
      <rect x={70} y={60} width={1440} height={1060} rx={40} fill="#4f9d50" />

      {/* gravel traps, pond, grandstands */}
      <ellipse cx={1415} cy={175} rx={85} ry={95} fill="#dcb96a" />
      <ellipse cx={175} cy={975} rx={95} ry={80} fill="#dcb96a" />
      <ellipse cx={420} cy={610} rx={80} ry={140} fill="#dcb96a" />
      <ellipse cx={1120} cy={830} rx={150} ry={65} fill="#67c3e0" />
      <Grandstand x={420} y={1064} width={720} />
      <Grandstand x={430} y={862} width={440} />
      <Grandstand x={720} y={220} width={400} />

      {/* road */}
      <path d={ROAD_PATH} fill="none" stroke="#fff" strokeWidth={ROAD + 10} strokeLinejoin="round" />
      {CELLS.map((cell, i) =>
        cell.cost > 1 ? (
          <g key={i} fill="none">
            <path d={cell.path} stroke="#fff" strokeWidth={ROAD + 30} />
            <path d={cell.path} stroke="#e63027" strokeWidth={ROAD + 30} strokeDasharray="20 20" />
          </g>
        ) : null
      )}
      <path d={ROAD_PATH} fill="none" stroke="#5d5f63" strokeWidth={ROAD} strokeLinejoin="round" />

      {CELLS.map((cell, i) => (
        <g key={i}>
          <line
            x1={cell.line[0].x} y1={cell.line[0].y} x2={cell.line[1].x} y2={cell.line[1].y}
            stroke="#fff" strokeWidth={3} opacity={0.8}
          />
          <circle
            cx={cell.label.x} cy={cell.label.y} r={19}
            fill={cell.cost === 1 ? "#fff" : cell.cost === 2 ? "#ffc53d" : "#ff5a47"}
          />
          <text x={cell.label.x} y={cell.label.y + 10} textAnchor="middle" fontSize={29} fontWeight="bold" fill="#111">
            {cell.cost}
          </text>
        </g>
      ))}

      {/* chequered start / finish line */}
      <line x1={start0.x} y1={start0.y} x2={start1.x} y2={start1.y} stroke="#fff" strokeWidth={26} />
      <line x1={start0.x} y1={start0.y} x2={start1.x} y2={start1.y} stroke="#111" strokeWidth={26} strokeDasharray="12.5 12.5" />

      {pawns.map((pawn, i) => {
        const spot = CELLS[pawn.position % CELL_COUNT].pawns[i];
        // The drawings point downwards, hence the quarter turn to follow the road.
        const heading = (spot.angle * 180) / Math.PI - 90;
        return (
          <g key={pawn.name} className={styles.pawn} style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}>
            <g transform={`rotate(${heading.toFixed(1)})`}>
              <image href={pawn.image} x={-34} y={-48} width={68} height={96}>
                <title>{pawn.name}</title>
              </image>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
