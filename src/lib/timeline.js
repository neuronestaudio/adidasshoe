// Segment-based scrubbing.
//
// Instead of mapping scroll linearly across every frame (which jump-cuts
// between angles), the film alternates between MOVE and HOLD segments:
//   • MOVE  — the shoe animates from one anchor frame to the next
//   • HOLD  — the shoe freezes on an anchor frame while its label animates
//             in, dwells, then animates out
// So the product stays beautifully in frame while you read, and motion only
// resumes once the label has cleared. Order:
//   move (shoe enters) → hold (label 1 in/out) → move → hold (label 2) → …
const FIRST_FRAME = 1
const LAST_FRAME = 459

// Relative scroll lengths of each segment kind.
const W_MOVE = 1.0 // a movement between two anchors
const W_MOVE_FIRST = 0.8 // shoe animating into the page
const W_MOVE_LAST = 0.7 // drift out to the final macro
const W_HOLD = 1.5 // a frozen beat long enough to read the label

const clamp01 = (t) => Math.min(1, Math.max(0, t))
const smoothstep = (t) => t * t * (3 - 2 * t)

// anchors: array of frame numbers (one per label), e.g. [90, 185, 290, 425]
export function buildTimeline(anchors) {
  const segs = []
  let prev = FIRST_FRAME
  anchors.forEach((a, i) => {
    segs.push({
      type: 'move',
      from: prev,
      to: a,
      w: i === 0 ? W_MOVE_FIRST : W_MOVE,
    })
    segs.push({ type: 'hold', frame: a, label: i, w: W_HOLD })
    prev = a
  })
  segs.push({ type: 'move', from: prev, to: LAST_FRAME, w: W_MOVE_LAST })

  const total = segs.reduce((s, x) => s + x.w, 0)
  let acc = 0
  segs.forEach((s) => {
    s.start = acc / total
    acc += s.w
    s.end = acc / total
  })

  // global progress p (0..1) -> normalized frame fraction (0..1)
  const frameFrac = (p) => {
    const seg = segs.find((s) => p <= s.end) || segs[segs.length - 1]
    let frame
    if (seg.type === 'move') {
      const lt = clamp01((p - seg.start) / (seg.end - seg.start))
      frame = seg.from + (seg.to - seg.from) * smoothstep(lt)
    } else {
      frame = seg.frame
    }
    return (frame - FIRST_FRAME) / (LAST_FRAME - FIRST_FRAME)
  }

  // opacity + vertical drift for label index i at progress p.
  // Within its hold: fade in (0→0.3), dwell (0.3→0.7), fade out (0.7→1).
  const labelState = (i, p) => {
    const seg = segs.find((s) => s.type === 'hold' && s.label === i)
    if (!seg) return { opacity: 0, y: 26 }
    const lt = (p - seg.start) / (seg.end - seg.start)
    if (lt <= 0) return { opacity: 0, y: 26 }
    if (lt >= 1) return { opacity: 0, y: -26 }
    let o
    if (lt < 0.3) o = lt / 0.3
    else if (lt > 0.7) o = (1 - lt) / 0.3
    else o = 1
    o = clamp01(o)
    // rise up on the way in, lift away on the way out
    const y = lt < 0.5 ? (1 - o) * 26 : -(1 - o) * 26
    return { opacity: o, y }
  }

  // where the intro overlay should be fully gone (end of the shoe's entrance)
  const introEnd = segs[0].end

  return { frameFrac, labelState, introEnd, segs }
}
