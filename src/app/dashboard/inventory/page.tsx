import { prisma } from "@/lib/prisma"
import { formatCurrency } from "@/lib/format"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default async function InventoryPage() {
  // Busca todos os itens do estoque com álbum relacionado
  const inventoryItems = await prisma.inventoryItem.findMany({
    include: { album: true },
    orderBy: [{ album: { ano: "desc" } }, { stickerCode: "asc" }],
  })

  // Calcula os totais para os cards de resumo
  const totalItems = inventoryItems.length
  const totalQuantity = inventoryItems.reduce((acc, item) => acc + item.quantity, 0)
  const totalReserved = inventoryItems.reduce((acc, item) => acc + item.reservedQty, 0)
  const totalOutOfStock = inventoryItems.filter((item) => item.quantity === 0).length

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Cabeçalho da página */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Estoque</h1>
        <p className="text-sm text-zinc-400">Controle de estoque de figurinhas</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Total de Itens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-white">{totalItems}</span>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Em Estoque
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-white">{totalQuantity}</span>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Reservados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-white">{totalReserved}</span>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Esgotados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-red-400">{totalOutOfStock}</span>
          </CardContent>
        </Card>
      </div>

      {/* Tabela principal de estoque */}
      <Card className="border-zinc-800 bg-zinc-900">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Figurinha</TableHead>
                <TableHead className="text-zinc-400">Nome</TableHead>
                <TableHead className="text-zinc-400">Álbum</TableHead>
                <TableHead className="text-zinc-400">Tipo</TableHead>
                <TableHead className="text-right text-zinc-400">Quantidade</TableHead>
                <TableHead className="text-right text-zinc-400">Reservado</TableHead>
                <TableHead className="text-right text-zinc-400">Disponível</TableHead>
                <TableHead className="text-right text-zinc-400">Custo Unit.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventoryItems.map((item) => {
                const disponivel = item.quantity - item.reservedQty

                // Define a cor do disponível: verde > 10, amarelo 1-10, vermelho = 0
                const disponivelColor =
                  disponivel > 10
                    ? "text-green-400"
                    : disponivel >= 1
                    ? "text-yellow-400"
                    : "text-red-400"

                // Destaque vermelho suave para itens esgotados
                const rowClass =
                  item.quantity === 0
                    ? "border-zinc-800 bg-red-950/30 hover:bg-red-950/40"
                    : "border-zinc-800 hover:bg-zinc-800/50"

                return (
                  <TableRow key={item.id} className={rowClass}>
                    {/* Código da figurinha */}
                    <TableCell className="font-mono text-sm font-medium text-white">
                      {item.stickerCode}
                    </TableCell>

                    {/* Nome da figurinha */}
                    <TableCell className="text-zinc-300">{item.stickerName}</TableCell>

                    {/* Nome e ano do álbum */}
                    <TableCell className="text-zinc-300">
                      <span>{item.album.nome}</span>
                      <span className="ml-1 text-xs text-zinc-500">
                        ({item.album.ano})
                      </span>
                    </TableCell>

                    {/* Badge de tipo: foil = âmbar, comum = zinc */}
                    <TableCell>
                      {item.tipo === "foil" ? (
                        <Badge className="border-amber-500/30 bg-amber-500/20 text-amber-400 hover:bg-amber-500/20">
                          Foil
                        </Badge>
                      ) : (
                        <Badge className="border-zinc-500/30 bg-zinc-500/20 text-zinc-400 hover:bg-zinc-500/20">
                          Comum
                        </Badge>
                      )}
                    </TableCell>

                    {/* Quantidade total */}
                    <TableCell className="text-right text-zinc-300">
                      {item.quantity}
                    </TableCell>

                    {/* Quantidade reservada */}
                    <TableCell className="text-right text-zinc-300">
                      {item.reservedQty}
                    </TableCell>

                    {/* Disponível com cor dinâmica */}
                    <TableCell className={`text-right font-medium ${disponivelColor}`}>
                      {disponivel}
                    </TableCell>

                    {/* Custo unitário formatado */}
                    <TableCell className="text-right text-zinc-300">
                      {formatCurrency(item.costCents)}
                    </TableCell>
                  </TableRow>
                )
              })}

              {/* Estado vazio */}
              {inventoryItems.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="py-10 text-center text-zinc-500"
                  >
                    Nenhum item no estoque.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
