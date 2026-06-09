import { useRef, useLayoutEffect, forwardRef } from 'react'

// Adidas Adizero Adios Pro Evo 3 product film @ 30fps (3760×2160) → 459 WebP
// frames extracted at 1280px wide:
//   f001–f040  black hold + fade-in (intro overlay lives here)
//   f050–f150  the shoe floats up — side profile, foam midsole
//   f160–f210  3/4 front — stack height, midsole rim, toe rocker
//   f240–f320  the upper — lacing + ADIZERO tongue, top-down
//   f330–f459  beauty side profile → macro of the translucent mesh upper
const FRAME_COUNT = 459
// The film ends on the mesh-upper macro (a natural final frame) — no loop tail.
const MAX_FRAME_INDEX = 459
// Pull back from a tight crop so the whole shoe sits in frame with a little
// breathing room (1.0 = fill/cover, lower = more zoomed out). The frames
// already have a dark background, so the margin blends into the page.
const ZOOM = 0.84

const frameUrl = (i) =>
  `/frames/f${String(i).padStart(3, '0')}.webp`
const clamp01 = (t) => Math.min(1, Math.max(0, t))

const FrameSequence = forwardRef(function FrameSequence({ progressRef }, ref) {
  const canvasRef = useRef(null)
  const imagesRef = useRef([])
  const loadedRef = useRef(0)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    // Hi-DPI sizing
    const setCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = window.innerWidth + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    setCanvasSize()

    // Load all frames
    const images = []
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image()
      img.src = frameUrl(i)
      img.onload = () => {
        loadedRef.current++
      }
      images.push(img)
    }
    imagesRef.current = images

    // draw a frame (cover fit, pulled back by ZOOM so the whole shoe shows)
    const drawFrame = (idx) => {
      const img = images[idx]
      if (!img || !img.complete) return
      const cw = window.innerWidth
      const ch = window.innerHeight
      const ir = img.width / img.height
      const cr = cw / ch
      let dw, dh
      if (ir > cr) {
        dh = ch
        dw = ch * ir
      } else {
        dw = cw
        dh = cw / ir
      }
      dw *= ZOOM
      dh *= ZOOM
      const dx = (cw - dw) / 2
      const dy = (ch - dh) / 2
      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(img, dx, dy, dw, dh)
    }

    // map a normalized frame fraction (0..1, already shaped by the timeline) ->
    // frame index. Holds/dwells are baked into the fraction by the caller.
    const render = (frac) => {
      const idx = Math.min(
        Math.round(clamp01(frac) * (MAX_FRAME_INDEX - 1)),
        MAX_FRAME_INDEX - 1
      )
      drawFrame(idx)
    }

    // initial paint once first frame loads
    const firstPaint = setInterval(() => {
      if (loadedRef.current > 0) {
        render(progressRef.current || 0)
        clearInterval(firstPaint)
      }
    }, 50)

    // expose render to parent via ref
    if (ref) {
      ref.current = render
    }

    // redraw on resize
    const onResize = () => {
      setCanvasSize()
      render(progressRef.current || 0)
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      clearInterval(firstPaint)
    }
  }, [ref, progressRef])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: '#0a0a0b' }}
    />
  )
})

export default FrameSequence
