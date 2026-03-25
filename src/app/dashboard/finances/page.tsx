import { prisma } from "@/lib/prisma"
import { formatCurrency, formatDate } from "@/lib/format"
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
import { DollarSign, TrendingDown, Wallet, FileText } from "lucide-react"

// Mapa de labels para categorias
const categoryLabels: Record<string, string> = {
  venda: "Venda",
  compra_estoque: "Compra Estoque",
  frete: "Frete",
  embalagem: "Embalagem",
  marketing: "Marketing",
  plataforma: "Plataforma",
  comissao: "Comissão",
}

export default async function FinancesPage() {
  // Busca todos os lançamentos financeiros ordenados por data decrescente
  const entries = await prisma.financialEntry.findMany({
    orderBy: { date: "desc" },
  })

  // Calcula resumos financeiros
  const totalReceitas = entries
    .filter((e) => e.type === "receita" && e.amountCents > 0)
    .reduce((sum, e) => sum + e.amountCents, 0)

  const totalDespesas = entries
    .filter((e) => e.type === "despesa")
    .reduce((sum, e) => sum + e.amountCents, 0)

  // Saldo = receitas + despesas (despesas já são negativas)
  const saldo = totalReceitas + totalDespesas

  const totalLancamentos = entries.length

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Financeiro</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Resumo financeiro e lançamentos
        </p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Receitas */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Receitas
            </CardTitle>
            <div className="rounded-md bg-green-500/10 p-2">
              <DollarSign className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-500">
              {formatCurrency(totalReceitas / 100)}
            </p>
          </CardContent>
        </Card>

        {/* Despesas */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Despesas
            </CardTitle>
            <div className="rounded-md bg-red-500/10 p-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-500">
              {formatCurrency(Math.abs(totalDespesas) / 100)}
            </p>
          </CardContent>
        </Card>

        {/* Saldo */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Saldo
            </CardTitle>
            <div className="rounded-md bg-blue-500/10 p-2">
              <Wallet className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${
                saldo >= 0 ? "text-green-500" : "text-red-500"
              }`}
            >
              {formatCurrency(saldo / 100)}
            </p>
          </CardContent>
        </Card>

        {/* Lançamentos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lançamentos
            </CardTitle>
            <div className="rounded-md bg-zinc-500/10 p-2">
              <FileText className="h-4 w-4 text-zinc-500" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalLancamentos}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabela de lançamentos */}
      <Card>
        <CardHeader>
          <CardTitle>Lançamentos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-8"
                  >
                    Nenhum lançamento encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                entries.map((entry) => (
                  <TableRow key={entry.id}>
                    {/* Data formatada */}
                    <TableCell className="whitespace-nowrap">
                      {formatDate(entry.date)}
                    </TableCell>

                    {/* Badge de tipo */}
                    <TableCell>
                      {entry.type === "receita" ? (
                        <Badge className="bg-green-500/15 text-green-500 hover:bg-green-500/20 border-0">
                          Receita
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/15 text-red-500 hover:bg-red-500/20 border-0">
                          Despesa
                        </Badge>
                      )}
                    </TableCell>

                    {/* Categoria com label amigável */}
                    <TableCell className="text-muted-foreground">
                      {categoryLabels[entry.category] ?? entry.category}
                    </TableCell>

                    {/* Descrição */}
                    <TableCell>{entry.description}</TableCell>

                    {/* Valor colorido conforme sinal */}
                    <TableCell
                      className={`text-right font-medium ${
                        entry.amountCents >= 0
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {formatCurrency(entry.amountCents / 100)}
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
