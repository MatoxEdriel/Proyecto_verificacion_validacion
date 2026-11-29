import lottie from "lottie-web/build/player/lottie_light";
import { useEffect, useRef } from "react";
import books from "../assets/animations/books.json";
import loans from "../assets/animations/loans.json";
import users from "../assets/animations/users.json";

const animations = { books, loans, users };

export type AnimationName = keyof typeof animations;

export function Animation({ name }: { name: AnimationName }) {
  const container = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const player = lottie.loadAnimation({
      container: container.current!,
      renderer: "svg",
      loop: false,
      autoplay: false,
      animationData: structuredClone(animations[name]),
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) player.goToAndStop(player.totalFrames - 1, true);
    else player.play();
    return () => player.destroy();
  }, [name]);

  return <span ref={container} className="block size-9" aria-hidden="true" />;
}
