"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Sticker } from "lucide-react"

interface AlbumData {
  id: string
  nome: string
  nomeCompleto: string | null
  ano: number
  codigo: string
  editora: string
  pais: string | null
  totalStickers: number
  disponivel: boolean
}

export function AlbumCarousel({ albums }: { albums: AlbumData[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  // Detecta qual álbum está visível pelo scroll
  const handleScroll = useCallback(() => {
    const container = scrollRef.current
    if (!container) return

    const scrollLeft = container.scrollLeft
    const cardWidth = container.children[0]?.clientWidth ?? 0
    const gap = 24 // gap-6 = 24px
    const index = Math.round(scrollLeft / (cardWidth + gap))
    setActiveIndex(Math.min(index, albums.length - 1))
  }, [albums.length])

  useEffect(() => {
    const container = scrollRef.current
    if (!container) return
    container.addEventListener("scroll", handleScroll, { passive: true })
    return () => container.removeEventListener("scroll", handleScroll)
  }, [handleScroll])

  // Navega para um álbum específico
  const scrollTo = (index: number) => {
    const container = scrollRef.current
    if (!container || !container.children[index]) return
    const child = container.children[index] as HTMLElement
    container.scrollTo({ left: child.offsetLeft - 24, behavior: "smooth" })
  }

  const prev = () => scrollTo(Math.max(0, activeIndex - 1))
  const next = () => scrollTo(Math.min(albums.length - 1, activeIndex + 1))

  const activeAlbum = albums[activeIndex]

  return (
    <div className="space-y-6">
      {/* Header com info do álbum ativo */}
      <div className="flex items-center justify-between">
        <div className="transition-all duration-300">
          <h2 className="text-3xl font-bold tracking-tight transition-all">
            {activeAlbum?.nome}
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {activeAlbum?.nomeCompleto}
          </p>
        </div>

        {/* Controles de navegação */}
        <div className="flex items-center gap-2">
          <button
            onClick={prev}
            disabled={activeIndex === 0}
            className="rounded-lg border border-border p-2 hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Álbum anterior"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-sm text-muted-foreground font-mono tabular-nums min-w-[4ch] text-center">
            {activeIndex + 1}/{albums.length}
          </span>
          <button
            onClick={next}
            disabled={activeIndex === albums.length - 1}
            className="rounded-lg border border-border p-2 hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Próximo álbum"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Carrossel horizontal com snap scroll */}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 -mx-2 px-2"
        style={{ scrollbarWidth: "none" }}
      >
        {albums.map((album, index) => {
          const isActive = index === activeIndex

          return (
            <div
              key={album.id}
              className={`
                snap-center shrink-0 w-[320px] rounded-xl border p-6 transition-all duration-300 cursor-pointer
                ${isActive
                  ? "border-primary bg-card shadow-lg shadow-primary/5 scale-100"
                  : "border-border bg-card/50 opacity-60 scale-95 hover:opacity-80"
                }
              `}
              onClick={() => scrollTo(index)}
            >
              {/* Ano grande */}
              <div className="flex items-start justify-between mb-4">
                <span className="text-5xl font-black tracking-tighter text-foreground/90">
                  {album.ano}
                </span>
                {album.disponivel ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    Disponível
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="opacity-60">
                    Indisponível
                  </Badge>
                )}
              </div>

              {/* Info */}
              <div className="space-y-2">
                <p className="font-semibold text-lg leading-tight">{album.nome}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {album.pais && <span>{album.pais}</span>}
                  <span>·</span>
                  <span>{album.editora}</span>
                </div>
              </div>

              {/* Figurinhas + Link */}
              <div className="flex items-end justify-between mt-6">
                <div className="flex items-baseline gap-1.5">
                  <Sticker className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">{album.totalStickers}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">
                    figurinhas
                  </span>
                </div>

                <Link
                  href={`/dashboard/albums/${album.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Ver detalhes →
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {/* Indicadores de posição (dots) */}
      <div className="flex justify-center gap-1.5">
        {albums.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={`
              rounded-full transition-all duration-300
              ${index === activeIndex
                ? "w-8 h-2 bg-primary"
                : "w-2 h-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              }
            `}
            aria-label={`Ir para álbum ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
