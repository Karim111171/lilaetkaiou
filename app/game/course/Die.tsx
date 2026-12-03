import styles from "./course.module.css";

// Pip positions on a 3 x 3 grid, for the faces 1 to 6.
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

export default function Die({ value }: { value: number }) {
  return (
    <svg className={styles.die} viewBox="0 0 100 100" role="img" aria-label={`Dé : ${value}`}>
      <rect x={3} y={3} width={94} height={94} rx={18} fill="#fff" stroke="#333" strokeWidth={5} />
      {PIPS[value - 1].map((pip) => (
        <circle key={pip} cx={26 + (pip % 3) * 24} cy={26 + Math.floor(pip / 3) * 24} r={9} fill="#222" />
      ))}
    </svg>
  );
}
