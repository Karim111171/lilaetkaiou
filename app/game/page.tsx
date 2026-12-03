import Image from "next/image";
import Link from "next/link";
import Header from "../../components/Header";
import styles from "./hub.module.css";

const GAMES = [
  {
    href: "/game/tresor",
    title: "La chasse au trésor",
    text: "Ramassez toutes les étoiles puis trouvez la sortie.",
    images: [
      { src: "/game/assets/lila-portrait.png", width: 68, height: 140 },
      { src: "/game/assets/pieces.svg", width: 86, height: 80 },
      { src: "/game/assets/kaiou-portrait.png", width: 96, height: 80 },
    ],
  },
  {
    href: "/game/course",
    title: "La course de Lila & Kaiou",
    text: "Lancez les dés et faites la course sur le circuit.",
    images: [
      { src: "/game/assets/kaiou-voiture.png", width: 96, height: 140 },
      { src: "/game/assets/lila-voiture.png", width: 107, height: 140 },
    ],
  },
];

export default function GamesPage() {
  return (
    <div className="container">
      <Header />

      <h1 className={styles.title}>Les jeux</h1>

      <div className={styles.grid}>
        {GAMES.map((game) => (
          <Link key={game.href} href={game.href} className={styles.card}>
            <div className={styles.pictures}>
              {game.images.map((image) => (
                <Image key={image.src} {...image} alt="" />
              ))}
            </div>
            <h2>{game.title}</h2>
            <p>{game.text}</p>
            <span className="cta-button">Jouer</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
