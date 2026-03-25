import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import {
  formatCurrency,
  formatDate,
  albumStatusLabel,
  albumStatusColor,
  orderStatusLabel,
  orderStatusColor,
} from "@/lib/format"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

function getInitials(nome: string): string {
  const parts = nome.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      albums: { include: { album: true } },
      orders: { orderBy: { createdAt: "desc" }, take: 5 },
      addresses: true,
    },
  })

  if (!customer) notFound()

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard/customers"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Voltar
      </Link>

      {/* Cabeçalho */}
      <div className="flex items-center gap-4">
        <Avatar className="h-14 w-14">
          <AvatarFallback className="bg-muted text-lg font-semibold">
            {getInitials(customer.nome)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold">{customer.nome}</h1>
          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
            <span>{customer.email}</span>
            {customer.telefone && (
              <>
                <span>·</span>
                <span>{customer.telefone}</span>
              </>
            )}
            <span>·</span>
            <span className="text-amber-400 font-medium">
              {customer.xp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Coleções */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Coleções</h2>

        {customer.albums.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Este cliente ainda não possui álbuns.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {customer.albums.map((ca) => (
              <div
                key={ca.id}
                className="rounded-lg border border-border bg-card p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium leading-tight">{ca.album.nome}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {ca.album.ano}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${albumStatusColor(ca.status)}`}
                  >
                    {albumStatusLabel(ca.status)}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Progresso</span>
                    <span>{ca.completionPct}%</span>
                  </div>
                  <div className="bg-secondary rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${ca.completionPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>
                    <span className="text-foreground font-medium">{ca.ownedCount}</span> coladas
                  </span>
                  <span>·</span>
                  <span>
                    <span className="text-foreground font-medium">{ca.missingCount}</span> faltam
                  </span>
                  <span>·</span>
                  <span>
                    <span className="text-foreground font-medium">{ca.duplicateCount}</span> repetidas
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Últimos Pedidos */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Últimos Pedidos</h2>

        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pedido</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customer.orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    Nenhum pedido encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                customer.orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm">
                      #{order.id.slice(-6).toUpperCase()}
                    </TableCell>
                    <TableCell>{formatCurrency(order.totalPriceCents)}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${orderStatusColor(order.status)}`}
                      >
                        {orderStatusLabel(order.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDate(order.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}
