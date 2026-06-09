import { useRef, useLayoutEffect } from 'react'

export default function ChapterIndicator({ chapters, timeline, progressRef }) {
  const dotsRef = useRef([])

  useLayoutEffect(() => {
    let raf
    const tick = () => {
      const p = progressRef.current
      chapters.forEach((c, i) => {
        const active = timeline.labelState(i, p).opacity > 0.15
        const dot = dotsRef.current[i]
        if (dot) {
          dot.style.backgroundColor = active ? '#c7fb45' : 'transparent'
          dot.style.borderColor = active
            ? 'rgba(199,251,69,0.95)'
            : 'rgba(255,255,255,0.3)'
          dot.style.transform = active ? 'scale(1.5)' : 'scale(1)'
        }
      })
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [chapters, timeline, progressRef])

  return (
    <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4">
      {chapters.map((c, i) => (
        <div
          key={c.id}
          ref={(el) => (dotsRef.current[i] = el)}
          className="w-2 h-2 rounded-full border transition-transform duration-300"
          style={{ borderColor: 'rgba(255,255,255,0.3)' }}
        />
      ))}
    </div>
  )
}
