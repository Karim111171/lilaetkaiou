// Sound files in public/game/sounds/.

const cache: Record<string, HTMLAudioElement> = {};

function play(name: string) {
  const sound = (cache[name] ??= new Audio(`/game/sounds/${name}.mp3`));
  sound.currentTime = 0;
  // A browser may refuse to play; the game goes on without the sound.
  sound.play().catch(() => {});
}

export function playDice() {
  play("dice");
}

export function playCar() {
  play("driving");
}

export function playVictory() {
  stopSounds(); // the engine must not cover the fanfare
  play("winner");
}

export function stopSounds() {
  Object.values(cache).forEach((sound) => sound.pause());
}
