import Image from "next/image";
import { CutLink } from "@/components/room/CutLink";
import { FrameRow } from "@/components/tn/FrameRow";
import { Held } from "@/components/tn/Held";
import { Mark } from "@/components/tn/Mark";
import { Kicker } from "@/components/tn/Needle";
import { Reveal } from "@/components/tn/Reveal";
import type { Shot } from "@/lib/clip";
import { people, TEAM } from "@/lib/people";

/**
 * The people behind the work: the team in a sentence, the team at work across
 * the screen, and then the people one by one, each once there is a photograph
 * and a few true words to show (lib/people).
 */
export function People({ more = true, shots }: { more?: boolean; shots: Shot[] }) {
  return (
    <section data-track-section="people" className="overflow-hidden border-t border-[color:var(--rule)] py-20 md:py-32">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-end gap-x-8 gap-y-8 px-5 md:px-10 lg:grid-cols-12">
        <Reveal kind="rise" className="lg:col-span-7">
          <Kicker>{TEAM.label}</Kicker>
          <h2 className="display mt-7 text-[clamp(56px,7.6vw,136px)]">
            The people behind <span className="em-serif">the work.</span>
          </h2>
        </Reveal>
        <Reveal kind="rise" delay={0.08} className="lg:col-span-4 lg:col-start-9 lg:pb-3">
          <p className="text-[18px] leading-[1.58] text-[color:var(--ink-soft)] [text-wrap:pretty] md:text-[20px]">{TEAM.body}</p>
          {more && (
            <CutLink href="/about" data-track="people-about" className="slate-link mt-7 inline-block text-[13px]">
              About the studio
            </CutLink>
          )}
        </Reveal>
      </div>

      <FrameRow shots={shots} sizes="(max-width: 767px) 48vw, 54vw" label="The team at work" track="people-clip" className="mt-12 md:mt-16" />

      {people.length > 0 && (
        <ul className="mx-auto mt-16 grid max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 px-5 md:mt-24 md:grid-cols-2 md:px-10">
          {people.map((p) => (
            <li key={p.name} className="grid grid-cols-[minmax(0,30fr)_minmax(0,70fr)] items-end gap-6 md:gap-8">
              {p.photo ? (
                <Image src={p.photo.src} alt={"Portrait of " + p.name} width={p.photo.width} height={p.photo.height} sizes="(max-width: 1024px) 30vw, 15vw" className="aspect-[4/5] w-full rounded-[10px] object-cover" />
              ) : (
                <span aria-hidden="true" className="seat grid aspect-[4/5] w-full place-items-center">
                  <Mark width={384} className="h-[38%] text-[color:var(--rule-strong)]" />
                </span>
              )}
              <div>
                <h3 className="display text-[clamp(44px,5vw,88px)]">{p.name}</h3>
                {p.title && <p className="mono mt-3">{p.title}</p>}
                {p.bio && <p className="mt-4 max-w-[40ch] text-[17px] leading-[1.6] text-[color:var(--ink-soft)]">{p.bio}</p>}
                <Held note={p.waiting} className="mt-5" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
