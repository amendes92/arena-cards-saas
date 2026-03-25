// Formata centavos para moeda brasileira
export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

// Formata data para pt-BR
export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date))
}

// Formata data e hora
export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date))
}

// Cores de badge por status do pedido
export function orderStatusColor(status: string) {
  const map: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    paid: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    shipped: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    delivered: "bg-green-500/20 text-green-400 border-green-500/30",
    cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
  }
  return map[status] || "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"
}

export function orderStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: "Pendente",
    paid: "Pago",
    shipped: "Enviado",
    delivered: "Entregue",
    cancelled: "Cancelado",
  }
  return map[status] || status
}

// Labels de status de álbum do cliente
export function albumStatusLabel(status: string) {
  const map: Record<string, string> = {
    collecting: "Colecionando",
    completed: "Completo",
    paused: "Pausado",
    archived: "Arquivado",
  }
  return map[status] || status
}

export function albumStatusColor(status: string) {
  const map: Record<string, string> = {
    collecting: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    completed: "bg-green-500/20 text-green-400 border-green-500/30",
    paused: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    archived: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
  }
  return map[status] || "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"
}
