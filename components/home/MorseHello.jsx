/**
 * HELLO in Morse code, drawn faintly at the foot of the homepage.
 * /fun/secret tells people to look for it.
 */
import React from "react";

// HELLO in Morse: H . . . .  E .  L . - . .  L . - . .  O - - -
const MORSE = ["....", ".", ".-..", ".-..", "---"];

export default function MorseHello({ className = "pb-8" }) {
  return (
    <div
      className={`flex items-center justify-start gap-px ${className}`}
      aria-hidden="true"
      title="Can you decode this?"
      style={{ opacity: 0.16 }}
    >
      {MORSE.map((letter, li) => (
        <React.Fragment key={li}>
          {li > 0 && <span className="inline-block w-3" />}
          {letter
            .split("")
            .map((sym, si) =>
              sym === "." ? (
                <span key={si} className="inline-block w-1.5 h-1.5 rounded-full bg-white mx-0.5" />
              ) : (
                <span key={si} className="inline-block w-4 h-1 bg-white mx-0.5" />
              )
            )}
        </React.Fragment>
      ))}
    </div>
  );
}
