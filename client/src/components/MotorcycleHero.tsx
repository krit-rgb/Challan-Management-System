import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './MotorcycleHero.css'
gsap.registerPlugin(ScrollTrigger)

const FRAME_COUNT = 119
const FRAME_PATH = '/vehicle-sequence-transparent'

export default function MotorcycleHero() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    const ctx = canvas?.getContext('2d')

    if (!canvas || !section || !ctx) return

    let cancelled = false
    let images: HTMLImageElement[] = []
    let currentFrame = 0
    let currentProgress = 0
    let availableFrames = 0
    let trigger: ScrollTrigger | undefined

    const drawFrame = (index: number, progress = 0) => {
      const image = images[index]
      if (!image?.complete || !image.naturalWidth) return

      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const fitScale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight,
      )

      // Transition from hero scale to corner scale.
      const startScale = 1.8
      const endScale = 0.52

      const scaleFactor =
        startScale + (endScale - startScale) * progress

      const scale = fitScale * scaleFactor

      const drawWidth = image.naturalWidth * scale
      const drawHeight = image.naturalHeight * scale

      // The bike starts on the right side of the hero.
      const startX = width * 0.70
      const startY = height * 0.50

      // Destination: bottom-right corner.
      const endX = width * 0.84
      const endY = height * 0.78

      const centerX = startX + (endX - startX) * progress
      const centerY = startY + (endY - startY) * progress

      const x = centerX - drawWidth / 2
      const y = centerY - drawHeight / 2

      ctx.drawImage(image, x, y, drawWidth, drawHeight)
    }

    const resize = () => drawFrame(currentFrame, currentProgress)

    const loadFrames = async () => {
      images = Array.from({ length: FRAME_COUNT }, (_, index) => {
        const image = new Image()
        image.decoding = 'async'
        image.src = `${FRAME_PATH}/${String(index + 1).padStart(4, '0')}.png`
        return image
      })

      // Wait for the first frame before showing the hero.
      try {
        await images[0].decode()
      } catch {
        if (!cancelled) {
          console.error('Could not load the first motorcycle frame.')
        }
        return
      }

      if (cancelled) return

      availableFrames = 1
      currentFrame = 0
      drawFrame(0)
      setLoaded(true)

      // Prepare the remaining frames.
      images.slice(1).forEach((image) => {
        image.decode()
          .then(() => {
            if (cancelled) return

            availableFrames++
            // Redraw if this is the frame currently requested.
            if (images[currentFrame] === image) {
              drawFrame(currentFrame)
            }
          })
          .catch(() => {
            console.warn('A motorcycle frame failed to load:', image.src)
          })
      })

      // Scroll progress controls the displayed frame.
      const playhead = { progress: 0 }

      trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=180%',
        pin: true,
        scrub: 0.5,
        animation: gsap.timeline()
          .to(playhead, {
            progress: 1,
            ease: 'none',
            onUpdate: () => {
              currentProgress = playhead.progress

              const requested = Math.round(
                playhead.progress * (FRAME_COUNT - 1)
              )

              currentFrame = requested

              let frameToDraw = requested

              while (
                frameToDraw > 0 &&
                !images[frameToDraw]?.naturalWidth
              ) {
                frameToDraw--
              }

              if (images[frameToDraw]?.naturalWidth) {
                drawFrame(frameToDraw, currentProgress)
              }
            },
          })
          .to('.hero-copy', {
  opacity: 0,
  y: -35,
  duration: 0.28,
  ease: 'none',
}, 0.48)

.fromTo('.hero-transition', {
  opacity: 0,
  y: 35,
}, {
  opacity: 1,
  y: 0,
  duration: 0.32,
  ease: 'none',
}, 0.62)

.to('.hero-transition', {
  opacity: 0,
  y: -20,
  duration: 0.18,
  ease: 'none',
}, 0.91)

.to('.hero-footer', {
  opacity: 0,
  duration: 0.2,
  ease: 'none',
}, 0.75)
      })

      window.addEventListener('resize', resize)
    }

    loadFrames()

    return () => {
      cancelled = true
      window.removeEventListener('resize', resize)
      trigger?.kill()
    }
  }, [])

  return (
    <section ref={sectionRef} className="motorcycle-hero">
      <div className="hero-copy">
        <p className="hero-eyebrow">
          TRAFFIC INTELLIGENCE
        </p>

         <h2>
    EVERY DETAIL.
    <br />
    <span>IN VIEW.</span>
  </h2>


        <p className="hero-description">
          Traffic intelligence. Violation tracking.
          <br />
          A clearer view of every journey.
        </p>

        <a className="hero-cta" href="#about">
          EXPLORE THE SYSTEM <span>↗</span>
        </a>
      </div>

      <canvas
        ref={canvasRef}
        className="motorcycle-canvas"
        aria-label="Motorcycle rotating through a rendered animation"
      />

      {!loaded && (
        <div className="hero-loading">
          LOADING VEHICLE SEQUENCE...
        </div>
      )}

      <div className="hero-footer">
        <span>SCROLL TO EXPLORE</span>
        <span>120 FRAMES / VEHICLE VISUALIZATION</span>
      </div>
    </section>
  )
}