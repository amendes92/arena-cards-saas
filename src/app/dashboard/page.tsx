import { prisma } from "@/lib/prisma"
import { formatCurrency, formatDate, orderStatusLabel, orderStatusColor } from "@/lib/format"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DollarSign, ShoppingCart, Users, Package } from "lucide-react"

export default async function DashboardPage() {
  const [
    revenueResult,
    totalOrders,
    activeCustomers,
    totalInventory,
    recentOrders,
    topAlbums,
  ] = await Promise.all([
    prisma.financialEntry.aggregate({
      where: { type: "receita" },
      _sum: { amountCents: true },
    }),
    prisma.order.count(),
    prisma.order.findMany({
      select: { customerId: true },
      distinct: ["customerId"],
    }),
    prisma.inventoryItem.count(),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    }),
    prisma.orderItem.groupBy({
      by: ["albumId"],
      _count: { albumId: true },
      orderBy: { _count: { albumId: "desc" } },
      take: 5,
    }),
  ])

  const albumIds = topAlbums.map((item) => item.albumId)
  const albums = await prisma.album.findMany({
    where: { id: { in: albumIds } },
    select: { id: true, nome: true, ano: true },
  })
  const albumMap = new Map(albums.map((a) => [a.id, a]))

  const totalRevenue = revenueResult._sum.amountCents ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Visão geral do desempenho da sua loja de figurinhas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Receita Total"
          value={formatCurrency(totalRevenue)}
          icon={DollarSign}
          description="Soma de todas as entradas financeiras"
        />
        <StatCard
          title="Pedidos"
          value={totalOrders.toString()}
          icon={ShoppingCart}
          description="Total de pedidos registrados"
        />
        <StatCard
          title="Clientes Ativos"
          value={activeCustomers.length.toString()}
          icon={Users}
          description="Clientes com ao menos um pedido"
        />
        <StatCard
          title="Itens em Estoque"
          value={totalInventory.toString()}
          icon={Package}
          description="Total de itens no inventário"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pedidos Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Cliente</th>
                    <th className="pb-3 font-medium text-muted-foreground">Total</th>
                    <th className="pb-3 font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 font-medium text-muted-foreground">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-muted-foreground">
                        Nenhum pedido encontrado.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border/50 last:border-0">
                        <td className="py-3 font-medium">{order.customer.nome}</td>
                        <td className="py-3 text-muted-foreground">
                          {formatCurrency(order.totalPriceCents)}
                        </td>
                        <td className="py-3">
                          <Badge variant="outline" className={orderStatusColor(order.status)}>
                            {orderStatusLabel(order.status)}
                          </Badge>
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Álbuns Mais Vendidos</CardTitle>
          </CardHeader>
          <CardContent>
            {topAlbums.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum álbum vendido ainda.
              </p>
            ) : (
              <ul className="space-y-3">
                {topAlbums.map((item, index) => {
                  const album = albumMap.get(item.albumId)
                  return (
                    <li
                      key={item.albumId}
                      className="flex items-center justify-between border-b border-border/50 pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-medium leading-tight">
                            {album?.nome ?? "Álbum desconhecido"}
                          </p>
                          {album?.ano && (
                            <p className="text-xs text-muted-foreground">{album.ano}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {item._count.albumId}{" "}
                        <span className="font-normal text-muted-foreground">vendas</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
