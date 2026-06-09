import { useRef, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initSmoothScroll } from '../lib/smoothScroll'
import { buildTimeline } from '../lib/timeline'
import FrameSequence from './FrameSequence'
import Chapter from './Chapter'
import ChapterIndicator from './ChapterIndicator'
import Editorial from './Editorial'

// `frame` = the anchor frame the film FREEZES on while this label animates in
// and out (see lib/timeline.js). Chosen to land on the best beat of footage:
//   f090 floating side profile  → 01 The Build
//   f185 3/4 front, stack + toe  → 02 Propulsion
//   f290 top-down lacing/upper   → 03 The Upper
//   f425 macro of the mesh upper → 04 Proven
const CHAPTERS = [
  {
    id: 0,
    align: 'left',
    kicker: '01 / The Build',
    title: '97 grams. Read that again.',
    body: "A men's UK 8½ that weighs less than a chocolate bar. Next-generation Lightstrike Pro Evo foam — nearly 50% lighter than before — stacks 39mm of cushioning with almost no penalty in grams.",
    frame: 90,
  },
  {
    id: 1,
    align: 'right',
    kicker: '02 / Propulsion',
    title: 'Built to throw you forward',
    body: 'A carbon-infused ENERGYRIM wraps the edge of the foot and returns 11% more forefoot energy. A toe rocker set at 60% of the length, on a race-tuned 39 / 36mm stack and 3mm drop, rolls every stride into the next.',
    frame: 185,
  },
  {
    id: 2,
    align: 'left',
    kicker: '03 / The Upper',
    title: 'More sail than shoe',
    body: 'The ultra-light, translucent engineered mesh is drawn from kitesurfing sails — barely there, and built to hold the foot through every gram of effort.',
    frame: 290,
  },
  {
    id: 3,
    align: 'right',
    kicker: '04 / Proven',
    title: 'Sub-two. Officially.',
    body: 'Every gram was stripped for one purpose. The Evo 3 helped carry Sebastian Sawe to a historic 1:59:30 marathon, while adidas lab testing shows a 1.6% gain in running economy over the Evo 2.',
    frame: 425,
  },
]

// One shared timeline drives the frame index, every label, and the indicator.
const TIMELINE = buildTimeline(CHAPTERS.map((c) => c.frame))

export default function CinematicLanding() {
  const rootRef = useRef(null)
  const pinRef = useRef(null)
  const frameRef = useRef(null)
  const progressRef = useRef(0)
  const barRef = useRef(null)
  const introRef = useRef(null)
  const veilRef = useRef(null)
  const frameWrapRef = useRef(null)

  useLayoutEffect(() => {
    initSmoothScroll()

    const ctx = gsap.context(() => {
      // Opening keyframes — the scene eases up from black and the title block
      // rises in, so the landing breathes instead of hard-cutting on load.
      const intro = gsap.timeline()
      intro.to(veilRef.current, { autoAlpha: 0, duration: 1.1, ease: 'power2.out' }, 0)
      intro.from(
        frameWrapRef.current,
        { scale: 1.07, duration: 1.8, ease: 'power2.out' },
        0
      )
      intro.from(
        introRef.current.children,
        { y: 28, opacity: 0, duration: 1, stagger: 0.13, ease: 'power3.out' },
        0.35
      )

      ScrollTrigger.create({
        trigger: pinRef.current,
        start: 'top top',
        end: '+=12000',
        pin: true,
        scrub: 1,
        onUpdate: (self) => {
          const p = self.progress
          progressRef.current = p
          // Frame index is shaped by the timeline (move → hold → move), so the
          // shoe freezes on each anchor while its label plays in and out.
          if (frameRef.current) frameRef.current(TIMELINE.frameFrac(p))
          if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
          // The intro overlay lives ON the first frame and lifts away as the
          // shoe animates into the page — no separate hero section to scroll past.
          if (introRef.current) {
            const o = gsap.utils.clamp(0, 1, 1 - p / TIMELINE.introEnd)
            introRef.current.style.opacity = o
            introRef.current.style.transform = `translateY(${(1 - o) * -24}px)`
          }
        },
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef}>
      {/* Load veil — covers the scene on first paint, then fades to reveal it
          (set above the grain so the whole open eases up from black). */}
      <div
        ref={veilRef}
        className="fixed inset-0 z-[60] pointer-events-none"
        style={{ background: '#0a0a0b' }}
      />

      {/* Pinned cinematic section — this IS the first thing on the page, so the
          film starts scrubbing the moment the user scrolls. */}
      <section ref={pinRef} className="h-screen w-full relative overflow-hidden">
        <div ref={frameWrapRef} className="absolute inset-0 will-change-transform">
          <FrameSequence ref={frameRef} progressRef={progressRef} />
        </div>

        {/* cinematic vignette for depth + text legibility */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(120% 90% at 50% 48%, transparent 40%, rgba(6,6,8,0.6) 100%)',
          }}
        />

        {/* side scrims — keep label copy legible even on the bright mesh frame,
            while leaving the centred product untouched */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(6,6,8,0.62) 0%, rgba(6,6,8,0) 30%, rgba(6,6,8,0) 70%, rgba(6,6,8,0.62) 100%)',
          }}
        />

        {/* scroll progress bar */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-white/5 z-30">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#c7fb45] to-[#eaffb0]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Persistent brand mark — top-left, stays through the film */}
        <div className="absolute top-6 left-7 z-30 flex items-center gap-3">
          <span className="font-[Archivo] font-extrabold tracking-tight text-sm text-white">
            adidas
          </span>
          <span className="h-3 w-px bg-white/25" />
          <span className="text-[10px] tracking-[0.35em] uppercase text-white/55">
            Adizero
          </span>
        </div>

        {/* Intro overlay — sits on frame one, fades on first scroll */}
        <div
          ref={introRef}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 will-change-[opacity,transform]"
          style={{ opacity: 1 }}
        >
          <p className="text-[11px] tracking-[0.5em] uppercase text-[#c7fb45]/80 mb-7">
            adidas · Performance
          </p>
          <h1 className="font-[Archivo] font-extrabold uppercase text-[2.6rem] leading-[0.95] sm:text-6xl md:text-7xl tracking-[-0.02em] text-white max-w-4xl">
            Adizero Adios
            <br />
            Pro Evo 3
          </h1>
          <p className="mt-7 max-w-md text-neutral-300/80 text-sm md:text-base leading-relaxed">
            The 97-gram marathon racer, engineered to all but disappear between
            you and the record.
          </p>
          <p className="mt-14 text-[11px] tracking-[0.35em] uppercase text-neutral-400 animate-pulse">
            Scroll to begin
          </p>
        </div>

        {CHAPTERS.map((c, i) => (
          <Chapter
            key={c.id}
            chapter={c}
            index={i}
            timeline={TIMELINE}
            progressRef={progressRef}
          />
        ))}
        <ChapterIndicator
          chapters={CHAPTERS}
          timeline={TIMELINE}
          progressRef={progressRef}
        />
      </section>

      {/* Magazine editorial — the shoe out in the world */}
      <Editorial />

      {/* Outro */}
      <section className="relative min-h-screen flex flex-col items-center justify-center gap-7 py-32 overflow-hidden">
        <p className="text-[11px] tracking-[0.5em] uppercase text-[#c7fb45]/70">
          Engineered to disappear
        </p>
        <h2 className="font-[Archivo] font-extrabold uppercase text-4xl md:text-6xl tracking-[-0.02em] text-center text-balance max-w-3xl px-6 leading-[1.02]">
          97 grams between you
          <br className="hidden md:block" /> and the record
        </h2>
        <p className="text-neutral-300/80 max-w-xl text-center px-6 leading-relaxed">
          Built with obsessive weight-saving for one job: race day. A
          stripped-back, limited release — the kind of shoe you save for the
          start line and the clock you came to beat.
        </p>

        {/* spec strip */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
          {[
            ['97g', 'UK 8½'],
            ['39 / 36mm', 'stack · 3mm drop'],
            ['+11%', 'forefoot return'],
            ['1:59:30', 'marathon record'],
          ].map(([big, small]) => (
            <div key={small} className="flex flex-col">
              <span className="font-[Archivo] font-bold text-xl md:text-2xl text-white tracking-tight">
                {big}
              </span>
              <span className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-1">
                {small}
              </span>
            </div>
          ))}
        </div>

        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="mt-8 inline-flex items-center gap-3 text-[11px] tracking-[0.35em] uppercase text-[#0a0a0b] bg-[#c7fb45] rounded-full px-8 py-3.5 font-semibold hover:bg-[#d8ff6b] transition-colors"
        >
          Replay the film
        </a>
        <p className="mt-8 text-[11px] tracking-[0.3em] uppercase text-neutral-500">
          adidas Adizero · Adios Pro Evo 3
        </p>
      </section>
    </div>
  )
}
