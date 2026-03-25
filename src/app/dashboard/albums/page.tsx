import { prisma } from "@/lib/prisma"
import { Album } from "lucide-react"
import { AlbumCarousel } from "@/components/album-carousel"

export default async function AlbumsPage() {
  const albums = await prisma.album.findMany({
    orderBy: { ano: "desc" },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Album className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Álbuns</h1>
          <p className="text-sm text-muted-foreground">
            Deslize para navegar entre os álbuns de figurinhas
          </p>
        </div>
      </div>

      {albums.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Nenhum álbum cadastrado.
        </p>
      ) : (
        <AlbumCarousel albums={albums} />
      )}
    </div>
  )
}
