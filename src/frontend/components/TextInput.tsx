import { useLayoutEffect, useRef, useState } from "react";

type Letter = { id: number; char: string; fresh: boolean };
type Ink = { value: string; letters: Letter[]; nextId: number };

function write(previous: Ink, value: string): Ink {
  const next = Array.from(value);
  const old = previous.letters;
  let start = 0;
  while (start < old.length && start < next.length && old[start]!.char === next[start]) start++;
  let end = 0;
  while (end < old.length - start && end < next.length - start && old[old.length - 1 - end]!.char === next[next.length - 1 - end]) end++;
  let nextId = previous.nextId;
  const added = next.slice(start, next.length - end).map((char) => ({ id: nextId++, char, fresh: true }));
  return { value, letters: [...old.slice(0, start), ...added, ...old.slice(old.length - end)], nextId };
}

function initial(value: string): Ink {
  const letters = Array.from(value).map((char, id) => ({ id, char, fresh: false }));
  return { value, letters, nextId: letters.length };
}

type Props = {
  name: string;
  value: string;
  inputMode?: "text" | "email" | "numeric" | "tel";
  onChange: (value: string) => void;
};

export function TextInput({ name, value, inputMode = "text", onChange }: Props) {
  const [ink, setInk] = useState(() => initial(value));
  const input = useRef<HTMLInputElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  if (ink.value !== value) setInk(write(ink, value));

  function follow() {
    requestAnimationFrame(() => {
      if (input.current && line.current) line.current.style.transform = `translateX(${-input.current.scrollLeft}px)`;
    });
  }

  useLayoutEffect(follow, [value]);

  return (
    <span className="ink">
      <input
        ref={input}
        className="input ink-input w-full"
        name={name}
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={follow}
        onSelect={follow}
        onKeyUp={follow}
        onBlur={follow}
      />
      <span className="ink-view" aria-hidden="true">
        <span ref={line} className="ink-line">
          {ink.letters.map((letter) => (
            <span key={letter.id} className={letter.fresh ? "ink-letter ink-fresh" : "ink-letter"}>
              {letter.char}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
