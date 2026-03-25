import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface AlbumDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function AlbumDetailPage({ params }: AlbumDetailPageProps) {
  // Next.js 16: params é assíncrono
  const { id } = await params

  const album = await prisma.album.findUnique({
    where: { id },
    include: { stickers: true },
  })

  if (!album) {
    notFound()
  }

  // Agrupa figurinhas por seção
  const stickersBySection = album.stickers.reduce<Record<string, typeof album.stickers>>(
    (acc, sticker) => {
      const section = sticker.secao || "Sem Seção"
      if (!acc[section]) acc[section] = []
      acc[section].push(sticker)
      return acc
    },
    {}
  )

  // Ordena seções alfabeticamente
  const sortedSections = Object.keys(stickersBySection).sort()

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Botão voltar */}
      <div>
        <Link href="/dashboard/albums" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>
      </div>

      {/* Cabeçalho do álbum */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{album.nome}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>{album.ano}</span>
          {album.pais && <span>{album.pais}</span>}
          <span>{album.editora}</span>
          <span className="flex items-baseline gap-1">
            <span className="text-base font-semibold text-foreground">
              {album.totalStickers}
            </span>
            figurinhas
          </span>
          {album.disponivel ? (
            <Badge className="bg-green-600 text-white hover:bg-green-600">
              Disponível
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-zinc-700 text-zinc-300">
              Indisponível
            </Badge>
          )}
        </div>
      </div>

      {/* Tabela de figurinhas agrupadas por seção */}
      {album.stickers.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Nenhuma figurinha cadastrada neste álbum.
        </p>
      ) : (
        <div className="flex flex-col gap-8">
          {sortedSections.map((section) => (
            <div key={section} className="flex flex-col gap-2">
              {/* Cabeçalho da seção */}
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {section}
              </h2>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Código</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead className="hidden sm:table-cell">Seção</TableHead>
                      <TableHead className="w-28">Tipo</TableHead>
                      <TableHead className="hidden md:table-cell w-20">Página</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stickersBySection[section].map((sticker) => (
                      <TableRow key={sticker.id}>
                        <TableCell className="font-mono text-xs">
                          {sticker.codigo}
                        </TableCell>
                        <TableCell>{sticker.nome}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">
                          {sticker.secao || "—"}
                        </TableCell>
                        <TableCell>
                          {sticker.tipo === "foil" ? (
                            <Badge className="bg-amber-600 text-white hover:bg-amber-600">
                              foil
                            </Badge>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="bg-zinc-700 text-zinc-300"
                            >
                              comum
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="hidden md:table-cell font-mono text-xs text-muted-foreground">
                          {sticker.pagina || "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
