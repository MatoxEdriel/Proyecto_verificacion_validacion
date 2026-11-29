declare module "*.svg" {
  const url: string;
  export default url;
}

declare module "lottie-web/build/player/lottie_light" {
  import type { LottiePlayer } from "lottie-web";
  const player: LottiePlayer;
  export default player;
}
