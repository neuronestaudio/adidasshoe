import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// A high-end magazine spread that lives after the product film: the shoe out in
// the world — worn, raced, tested, displayed. All imagery is license-clear stock
// (Pexels), graded toward the site's monochrome/lime look so it reads as one
// editorial rather than a stock grab-bag.

function Figure({ src, alt, fig, caption, className = '' }) {
  return (
    <figure
      data-reveal
      className={`group relative overflow-hidden rounded-sm bg-neutral-900 ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover grayscale-[0.65] contrast-[1.05] brightness-[0.92] transition-[filter,transform] duration-[900ms] ease-out group-hover:grayscale-0 group-hover:brightness-100 group-hover:scale-[1.04]"
      />
      {/* legibility gradient + caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />
      <figcaption className="absolute bottom-0 left-0 right-0 p-4 md:p-5 flex items-baseline gap-3">
        <span className="font-[Archivo] text-[#c7fb45] text-xs font-bold tracking-tight shrink-0">
          {fig}
        </span>
        <span className="text-[11px] md:text-xs text-neutral-300/90 leading-snug tracking-wide">
          {caption}
        </span>
      </figcaption>
    </figure>
  )
}

export default function Editorial() {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // reveal each figure / block as it enters
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 46,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })
      // gentle parallax drift inside the full-bleed hero
      const hero = rootRef.current.querySelector('[data-parallax]')
      if (hero) {
        gsap.fromTo(
          hero,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: hero.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )
      }
      ScrollTrigger.refresh()
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      className="relative bg-[#0a0a0b] px-5 md:px-10 py-28 md:py-40"
    >
      <div className="mx-auto max-w-7xl">
        {/* header */}
        <div data-reveal className="max-w-3xl">
          <p className="text-[11px] tracking-[0.45em] uppercase text-[#c7fb45]/80">
            Field Notes / The Proving Ground
          </p>
          <h2 className="mt-6 font-[Archivo] font-extrabold uppercase tracking-[-0.02em] text-4xl md:text-6xl leading-[0.98]">
            Made to be run,
            <br />
            not shelved
          </h2>
          <p className="mt-7 max-w-xl text-neutral-300/80 leading-relaxed">
            A racing shoe earns its name on the road, not in a case. Dawn tempo
            runs, coastal long efforts, the lab treadmill, the start-line ritual —
            this is the Adizero Adios Pro Evo 3 where it belongs.
          </p>
        </div>

        {/* full-bleed hero with parallax + pull quote */}
        <div
          data-reveal
          className="relative mt-14 md:mt-20 h-[62vh] md:h-[78vh] overflow-hidden rounded-sm"
        >
          <img
            data-parallax
            src="/editorial/runner-solo.jpg"
            alt="A lone runner on an empty road at dawn"
            className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover grayscale-[0.5] contrast-[1.08] brightness-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
          <div className="absolute inset-0 flex items-end">
            <div className="p-6 md:p-12 max-w-2xl">
              <p className="font-[Archivo] font-extrabold text-3xl md:text-5xl leading-[1.05] tracking-[-0.01em] text-balance">
                “The shoe you forget you’re wearing — until the clock reminds you.”
              </p>
              <p className="mt-5 text-[11px] tracking-[0.35em] uppercase text-neutral-300/70">
                Fig. 01 — Dawn tempo. One runner, one clock.
              </p>
            </div>
          </div>
        </div>

        {/* editorial grid */}
        <div className="mt-6 grid grid-cols-12 gap-4 md:gap-6">
          <Figure
            src="/editorial/lacing-up.jpg"
            alt="An athlete lacing up on a running track"
            fig="Fig. 02"
            caption="The pre-race ritual — laced, set, nothing left to think about."
            className="col-span-12 md:col-span-5 aspect-[4/5]"
          />

          {/* pull quote */}
          <div
            data-reveal
            className="col-span-12 md:col-span-7 flex flex-col justify-center px-2 md:px-6 py-8"
          >
            <span className="font-[Archivo] text-[#c7fb45] text-sm font-bold tracking-tight">
              97 g
            </span>
            <p className="mt-4 font-[Archivo] font-bold text-2xl md:text-4xl leading-[1.1] tracking-[-0.01em] text-balance">
              Ninety-seven grams between you and the record. The rest is up to
              your legs.
            </p>
            <p className="mt-6 max-w-md text-neutral-400/80 text-sm leading-relaxed">
              Lightstrike Pro Evo foam and a carbon ENERGYRIM do the carrying;
              the translucent sail-mesh upper barely registers.
            </p>
          </div>

          <Figure
            src="/editorial/runners-coast.jpg"
            alt="Three runners on a coastal road at golden hour"
            fig="Fig. 03"
            caption="Coastal long run, golden hour — economy you can feel by mile twenty."
            className="col-span-12 md:col-span-7 aspect-[16/10]"
          />
          <Figure
            src="/editorial/tested-treadmill.jpg"
            alt="A running shoe mid-stride on a treadmill in a dark studio"
            fig="Fig. 04"
            caption="Lab testing — a measured 1.6% gain in running economy over the Evo 2."
            className="col-span-12 md:col-span-5 aspect-[16/10] md:aspect-auto"
          />

          <Figure
            src="/editorial/stride-rear.jpg"
            alt="Rear view of a runner at toe-off"
            fig="Fig. 05"
            caption="Toe-off — where the 11% of extra forefoot energy goes to work."
            className="col-span-12 md:col-span-8 aspect-[16/9]"
          />
          <Figure
            src="/editorial/on-display.jpg"
            alt="A pair of running shoes in the studio"
            fig="Fig. 06"
            caption="Studio, between sessions. Built for race day, and little else."
            className="col-span-12 md:col-span-4 aspect-[16/9] md:aspect-auto"
          />
        </div>
      </div>
    </section>
  )
}
