"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Header from "../../../components/Header";
import Circuit from "./Circuit";
import Die from "./Die";
import { CELL_COUNT, FINISH, LAPS, advance } from "./track";
import styles from "./course.module.css";

const PLAYERS = [
  { name: "Kaiou", image: "/game/assets/kaiou-voiture.png", color: "#d8121b" },
  { name: "Lila", image: "/game/assets/lila-voiture.png", color: "#1230d0" },
];

const STEP_MS = 220;

const rollDie = () => 1 + Math.floor(Math.random() * 6);

export default function RacePage() {
  const [positions, setPositions] = useState([0, 0]);
  const [target, setTarget] = useState(0);
  const [turn, setTurn] = useState(0);
  const [starter, setStarter] = useState(0);
  const [dice, setDice] = useState<number[] | null>(null);
  const [moving, setMoving] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [message, setMessage] = useState("Kaiou commence !");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Move the current pawn one cell at a time until it reaches its target.
  useEffect(() => {
    if (!moving) return;

    if (positions[turn] < target) {
      timer.current = setTimeout(() => {
        setPositions((prev) => prev.map((p, i) => (i === turn ? p + 1 : p)));
      }, STEP_MS);
      return () => clearTimeout(timer.current);
    }

    setMoving(false);
    if (target >= FINISH) {
      setWinner(turn);
      setMessage(`🏆 ${PLAYERS[turn].name} gagne la course !`);
    } else {
      setTurn(1 - turn);
    }
  }, [moving, positions, target, turn]);

  const play = () => {
    if (moving || winner !== null) return;
    const roll = [rollDie(), rollDie()];
    const points = roll[0] + roll[1];
    const next = advance(positions[turn], points);
    const cells = next - positions[turn];

    setDice(roll);
    setTarget(next);
    setMoving(true);
    setMessage(`${PLAYERS[turn].name} : ${points} points, ${cells} case${cells > 1 ? "s" : ""}`);
  };

  const restart = () => {
    clearTimeout(timer.current);
    setPositions([0, 0]);
    setTarget(0);
    // The player who starts has an edge, so it alternates from race to race.
    const first = 1 - starter;
    setStarter(first);
    setTurn(first);
    setDice(null);
    setMoving(false);
    setWinner(null);
    setMessage(`${PLAYERS[first].name} commence !`);
  };

  const lap = (position: number) => Math.min(LAPS, Math.floor(position / CELL_COUNT) + 1);

  return (
    <div className={`container ${styles.screen}`}>
      <Header />

      <div className={styles.page}>
        <div className={styles.boardArea}>
          <Circuit pawns={PLAYERS.map((player, i) => ({ ...player, position: positions[i] }))} />
        </div>

        <div className={styles.panel}>
          <h1 className={styles.title}>La course de Lila &amp; Kaiou</h1>

          <div className={styles.players}>
            {PLAYERS.map((player, i) => (
              <div
                key={player.name}
                className={styles.player}
                style={{ borderColor: turn === i && winner === null ? player.color : "transparent" }}
              >
                <Image src={player.image} alt="" width={36} height={36} className={styles.avatar} />
                <strong style={{ color: player.color }}>{player.name}</strong>
                <span>Tour {lap(positions[i])}/{LAPS}</span>
              </div>
            ))}
          </div>

          <div className={styles.diceRow}>
            {(dice ?? [1, 1]).map((value, i) => (
              <Die key={i} value={value} />
            ))}
          </div>

          <p className={styles.message} aria-live="polite">{message}</p>

          <div className={styles.controls}>
            {winner === null ? (
              <button onClick={play} disabled={moving} className={styles.roll} style={{ background: PLAYERS[turn].color }}>
                {PLAYERS[turn].name}, lance les dés
              </button>
            ) : (
              <button onClick={restart} className={styles.roll}>Rejouer</button>
            )}
            <button onClick={restart} className={styles.small} title="Recommencer" aria-label="Recommencer">🔁</button>
            <Link href="/game" className={styles.small}>Les jeux</Link>
          </div>

          <p className={styles.rules}>
            2 dés = vos points. Chaque case coûte son chiffre (au moins 1 case par tour).
            Premier à {LAPS} tours gagne !
          </p>
        </div>
      </div>
    </div>
  );
}
