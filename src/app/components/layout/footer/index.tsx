"use client";

import { useState } from "react";
import { Languages } from "lucide-react";
import { Cormorant_Garamond, Noto_Serif_Tamil } from "next/font/google";

const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ["tamil"],
  weight: ["600", "700"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["italic"],
});

const ENGLISH_QUOTE =
  "Even if it cannot be achieved through God, your effort will still pay you the wages for your hard work.";

const Footer = () => {
  const [isEnglish, setIsEnglish] = useState(false);

  return (
    <footer className="relative z-10 w-full transition-colors">
      <div className="mx-auto flex min-h-[160px] max-w-3xl flex-col items-center justify-center gap-4 border-t border-border/60 px-5 py-12 sm:px-6">
        <figure className="text-center space-y-2.5 select-none">
          {isEnglish ? (
            <blockquote
              className={`${cormorant.className} max-w-xl text-xl sm:text-2xl font-bold italic leading-relaxed tracking-tight text-primary/90`}
            >
              &ldquo;{ENGLISH_QUOTE}&rdquo;
            </blockquote>
          ) : (
            <blockquote
              lang="ta"
              className={`${notoSerifTamil.className} text-base sm:text-lg font-semibold leading-relaxed text-primary/90`}
            >
              தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்
              <br />
              மெய்வருத்தக் கூலி தரும்.
            </blockquote>
          )}

          <figcaption className="flex items-center justify-center gap-3 font-mono text-xs tracking-widest uppercase text-secondary/70">
            <span>- {isEnglish ? "Thirukkural 619" : "திருக்குறள் 619"}</span>
            <button
              type="button"
              onClick={() => setIsEnglish((prev) => !prev)}
              aria-label={
                isEnglish
                  ? "Show quote in Tamil"
                  : "Translate quote to English"
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-surface/60 px-2.5 py-0.5 text-[11px] font-medium normal-case tracking-normal text-secondary transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
            >
              <Languages className="h-3 w-3" />
              <span>{isEnglish ? "தமிழ்" : "Translate"}</span>
            </button>
          </figcaption>
        </figure>
      </div>
    </footer>
  );
};

export default Footer;
