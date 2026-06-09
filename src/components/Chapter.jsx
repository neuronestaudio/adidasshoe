import { useRef, useLayoutEffect } from 'react'

export default function Chapter({ chapter, index, timeline, progressRef }) {
  const elRef = useRef(null)

  useLayoutEffect(() => {
    let raf
    const tick = () => {
      // The label only appears during its hold beat — fading in, dwelling, then
      // lifting away — while the shoe stays frozen in frame behind it.
      const { opacity, y } = timeline.labelState(index, progressRef.current)
      if (elRef.current) {
        elRef.current.style.opacity = opacity
        elRef.current.style.transform = `translateY(${y}px)`
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [index, timeline, progressRef])

  const alignClass =
    chapter.align === 'right'
      ? 'items-end text-right right-[7%]'
      : 'items-start text-left left-[7%]'

  return (
    <div
      ref={elRef}
      className={`absolute top-1/2 -translate-y-1/2 ${alignClass} max-w-md flex flex-col gap-4 will-change-[opacity,transform]`}
      style={{ opacity: 0, textShadow: '0 2px 24px rgba(0,0,0,0.65)' }}
    >
      <div className="flex items-center gap-3">
        {chapter.align !== 'right' && (
          <span className="h-px w-8 bg-[#c7fb45]/60" />
        )}
        <p className="text-[11px] tracking-[0.35em] uppercase text-[#c7fb45]/90">
          {chapter.kicker}
        </p>
        {chapter.align === 'right' && (
          <span className="h-px w-8 bg-[#c7fb45]/60" />
        )}
      </div>
      <h2 className="font-[Archivo] text-3xl md:text-5xl font-bold tracking-[-0.02em] text-balance leading-[1.05]">
        {chapter.title}
      </h2>
      <p className="text-neutral-200/90 text-sm md:text-base leading-relaxed max-w-sm">
        {chapter.body}
      </p>
    </div>
  )
}
