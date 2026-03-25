import { prisma } from "@/lib/prisma"
import { formatCurrency, formatDate, orderStatusLabel, orderStatusColor } from "@/lib/format"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Mapeia método de pagamento para label legível
function paymentMethodLabel(method: string | null): string {
  if (!method) return "—"
  const map: Record<string, string> = {
    pix: "PIX",
    card: "Cartão",
    boleto: "Boleto",
  }
  return map[method.toLowerCase()] ?? method.charAt(0).toUpperCase() + method.slice(1)
}

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    include: { customer: true, items: true },
    orderBy: { createdAt: "desc" },
  })

  // Contadores para os cards de resumo
  const totalOrders = orders.length
  const pendingOrders = orders.filter((o) => o.status === "pending").length
  const shippedOrders = orders.filter((o) => o.status === "shipped").length
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length

  const statCards = [
    { title: "Total de Pedidos", value: totalOrders },
    { title: "Pendentes", value: pendingOrders },
    { title: "Enviados", value: shippedOrders },
    { title: "Entregues", value: deliveredOrders },
  ]

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Cabeçalho da página */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Pedidos</h1>
        <p className="text-sm text-zinc-400">Acompanhe todos os pedidos</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="border-zinc-800 bg-zinc-900">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabela de pedidos */}
      <Card className="border-zinc-800 bg-zinc-900">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Pedido</TableHead>
                <TableHead className="text-zinc-400">Cliente</TableHead>
                <TableHead className="text-zinc-400">Itens</TableHead>
                <TableHead className="text-zinc-400">Total</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-zinc-400">Pagamento</TableHead>
                <TableHead className="text-zinc-400">Rastreio</TableHead>
                <TableHead className="text-zinc-400">Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow className="border-zinc-800">
                  <TableCell
                    colSpan={8}
                    className="py-10 text-center text-sm text-zinc-500"
                  >
                    Nenhum pedido encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    {/* ID curto com prefixo # */}
                    <TableCell className="font-mono text-sm text-zinc-300">
                      #{order.id.slice(-6).toUpperCase()}
                    </TableCell>

                    {/* Nome do cliente */}
                    <TableCell className="text-zinc-300">
                      {order.customer?.nome ?? "—"}
                    </TableCell>

                    {/* Quantidade de itens */}
                    <TableCell className="text-zinc-300">{order.items.length}</TableCell>

                    {/* Valor total formatado */}
                    <TableCell className="text-zinc-300">
                      {formatCurrency(order.totalPriceCents)}
                    </TableCell>

                    {/* Badge de status com cor dinâmica */}
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={orderStatusColor(order.status)}
                      >
                        {orderStatusLabel(order.status)}
                      </Badge>
                    </TableCell>

                    {/* Método de pagamento */}
                    <TableCell className="text-zinc-300">
                      {paymentMethodLabel(order.paymentMethod)}
                    </TableCell>

                    {/* Código de rastreio */}
                    <TableCell className="font-mono text-sm text-zinc-300">
                      {order.trackingCode ?? "—"}
                    </TableCell>

                    {/* Data de criação */}
                    <TableCell className="text-zinc-300">
                      {formatDate(order.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
