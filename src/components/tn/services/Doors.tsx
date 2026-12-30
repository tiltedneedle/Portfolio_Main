import Image from "next/image";
import { DOORS_TO } from "@/lib/examples";
import { CAPABILITIES } from "@/lib/home-copy";
import { onScreen } from "@/lib/sizes";

/**
 * The three things the studio does, as three pictures in a row, each the way
 * down to its own chapter. On a phone they are three lines to press, the word
 * with its picture beside it (globals.css, "the doors").
 */
export function Doors() {
  return (
    <nav aria-label="On this page" className="doors page-col">
      <ul>
        {CAPABILITIES.map((c) => (
          <li key={c.key}>
            <a href={"#" + c.key} data-track={"services-jump-" + c.key} className="group">
              <span className="doors-face">
                <Image src={DOORS_TO[c.key].src} alt="" fill sizes={"(max-width: 767px) 28vw, " + onScreen(32)} loading="eager" style={{ objectPosition: DOORS_TO[c.key].keep }} className="object-cover" />
              </span>
              <span className="doors-words">
                <span className="face block">{c.title}</span>
                <span aria-hidden="true" className="face text-[24px] leading-none text-[color:var(--ink-mid)] transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-1 group-hover:text-[color:var(--ink)] max-md:hidden">
                  &darr;
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
