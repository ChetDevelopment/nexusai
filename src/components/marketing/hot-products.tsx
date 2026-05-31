"use client"

import { useState, useEffect, useRef, useCallback, useId } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Sparkles, Star, TrendingUp } from "lucide-react"

interface Product {
  id: string
  name: string
  tagline: string
  price: string
  badge?: string
  gradient: string
  icon: string
  color: string
}

const products: Product[] = [
  {
    id: "1",
    name: "ChatGPT Plus",
    tagline: "Advanced reasoning & coding",
    price: "$20/mo",
    badge: "Best Seller",
    gradient: "from-emerald-500/20 to-teal-500/10",
    icon: "GPT",
    color: "#10B981",
  },
  {
    id: "2",
    name: "Claude Pro",
    tagline: "Long-form content expert",
    price: "$18/mo",
    badge: "Popular",
    gradient: "from-orange-500/20 to-amber-500/10",
    icon: "CL",
    color: "#F59E0B",
  },
  {
    id: "3",
    name: "Midjourney",
    tagline: "Premium AI image generation",
    price: "$28/mo",
    badge: "Hot",
    gradient: "from-violet-500/20 to-purple-500/10",
    icon: "MJ",
    color: "#8B5CF6",
  },
  {
    id: "4",
    name: "Perplexity Pro",
    tagline: "AI-powered research",
    price: "$15/mo",
    badge: "Trending",
    gradient: "from-sky-500/20 to-blue-500/10",
    icon: "PP",
    color: "#0EA5E9",
  },
  {
    id: "5",
    name: "Runway ML",
    tagline: "Video generation & editing",
    price: "$22/mo",
    badge: "New",
    gradient: "from-rose-500/20 to-pink-500/10",
    icon: "RW",
    color: "#F43F5E",
  },
  {
    id: "6",
    name: "ElevenLabs",
    tagline: "Voice synthesis AI",
    price: "$12/mo",
    badge: "Popular",
    gradient: "from-cyan-500/20 to-teal-500/10",
    icon: "EL",
    color: "#06B6D4",
  },
]

function Particles() {
  const [mounted, setMounted] = useState(false)
  const particlesRef = useRef<Array<{ id: number; x: number; y: number; size: number; duration: number; delay: number; opacity: number }>>([])

  useEffect(() => {
    if (particlesRef.current.length === 0) {
      particlesRef.current = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 1,
        duration: Math.random() * 6 + 4,
        delay: Math.random() * 5,
        opacity: Math.random() * 0.4 + 0.1,
      }))
    }
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" suppressHydrationWarning>
      {particlesRef.current.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/30"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [p.opacity, p.opacity * 2, p.opacity],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

function ProductCard({
  product,
  isActive,
  index,
  total,
  onClick,
}: {
  product: Product
  isActive: boolean
  index: number
  total: number
  onClick: () => void
}) {
  const angle = (index / total) * 360
  const isVisible = Math.abs(index) <= 2 || Math.abs(index) >= total - 2

  if (!isVisible) return null

  const scale = isActive ? 1 : 0.75
  const opacity = isActive ? 1 : 0.5
  const zIndex = isActive ? 10 : 0

  return (
    <motion.div
      className="absolute cursor-pointer"
      style={{
        perspective: 1500,
        zIndex,
      }}
      animate={{
        scale,
        opacity,
        rotateY: isActive ? 0 : angle > 180 ? -25 : 25,
        x: isActive ? 0 : Math.sin((angle * Math.PI) / 180) * 320,
        y: isActive ? 0 : Math.abs(Math.sin((angle * Math.PI) / 180)) * 20,
        filter: isActive ? "blur(0px)" : "blur(1px)",
      }}
      transition={{
        type: "spring",
        stiffness: 80,
        damping: 20,
        mass: 1,
      }}
      onClick={onClick}
      whileHover={isActive ? { scale: 1.05 } : {}}
    >
      <div
        className={`
          relative w-[260px] md:w-[300px] rounded-2xl p-6
          backdrop-blur-xl border transition-all duration-300
          ${isActive
            ? "bg-white/[0.08] border-white/20 shadow-[0_0_40px_-12px_rgba(139,92,246,0.5)]"
            : "bg-white/[0.04] border-white/5 shadow-lg"
          }
        `}
      >
        {product.badge && isActive && (
          <div className="absolute -top-3 -right-3 z-20">
            <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/30">
              <Sparkles className="w-3 h-3" />
              {product.badge}
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 mb-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold text-white shadow-lg"
            style={{ background: `linear-gradient(135deg, ${product.color}, ${product.color}88)` }}
          >
            {product.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold text-lg truncate">{product.name}</h3>
            <p className="text-white/50 text-sm truncate">{product.tagline}</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-white font-bold text-xl">{product.price}</span>
            <span className="text-white/40 text-xs ml-1">/month</span>
          </div>
          {isActive && (
            <motion.button
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 transition-all shadow-lg shadow-violet-500/25"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              Subscribe
            </motion.button>
          )}
        </div>

        {isActive && (
          <div
            className="absolute inset-0 rounded-2xl -z-10 opacity-50 blur-3xl"
            style={{
              background: `radial-gradient(ellipse at center, ${product.color}33 0%, transparent 70%)`,
            }}
          />
        )}
      </div>
    </motion.div>
  )
}

export function HotProducts() {
  const [activeIndex, setActiveIndex] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const goTo = useCallback((index: number) => {
    setActiveIndex(((index % products.length) + products.length) % products.length)
  }, [])

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo])
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo])

  useEffect(() => {
    intervalRef.current = setInterval(next, 3500)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [next])

  const getPositionIndex = (i: number) => {
    const diff = i - activeIndex
    const half = Math.floor(products.length / 2)
    return diff > half ? diff - products.length : diff < -half ? diff + products.length : diff
  }

  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B1A] via-[#0F0F2A] to-[#0B0B1A]" />

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-fuchsia-600/5 rounded-full blur-[150px] pointer-events-none" />

      <Particles />

      <div className="relative z-10 container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-sm text-white/60 mb-6">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              Trending now
            </div>
          </motion.div>

          <motion.h2
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Hot{" "}
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              Products
            </span>
          </motion.h2>

          <motion.p
            className="mt-4 text-white/40 text-lg max-w-xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Premium AI tools at exclusive rates — curated for performance
          </motion.p>
        </div>

        {/* Carousel */}
        <div
          className="relative mx-auto"
          style={{
            perspective: 1500,
            height: 400,
            maxWidth: 1100,
          }}
        >
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{ transformStyle: "preserve-3d" }}
          >
            <AnimatePresence mode="popLayout">
              {products.map((product, i) => {
                const pos = getPositionIndex(i)
                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isActive={pos === 0}
                    index={pos}
                    total={products.length}
                    onClick={() => goTo(i)}
                  />
                )
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation */}
        <motion.div
          className="flex items-center justify-center gap-4 mt-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <button
            onClick={prev}
            className="group flex items-center justify-center w-12 h-12 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20 transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5 text-white/40 group-hover:text-white/80 transition-colors" />
          </button>

          <div className="flex items-center gap-2 px-4">
            {products.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === activeIndex
                    ? "w-8 h-2 bg-gradient-to-r from-violet-500 to-blue-500"
                    : "w-2 h-2 bg-white/20 hover:bg-white/40"
                }`}
                aria-label={`Go to product ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={next}
            className="group flex items-center justify-center w-12 h-12 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20 transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-white/80 transition-colors" />
          </button>
        </motion.div>
      </div>
    </section>
  )
}
