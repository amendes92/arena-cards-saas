import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import { PrismaClient } from "../src/generated/prisma/client"

const adapter = new PrismaBetterSqlite3({ url: "file:prisma/dev.db" })

const prisma = new PrismaClient({ adapter })

// Dados dos álbuns de Copa do Mundo
const albumsData = [
  { nome: "Copa 1970", nomeCompleto: "FIFA World Cup Mexico 1970™", ano: 1970, codigo: "WC1970", pais: "México", totalStickers: 288 },
  { nome: "Copa 1974", nomeCompleto: "FIFA World Cup Germany 1974™", ano: 1974, codigo: "WC1974", pais: "Alemanha", totalStickers: 400 },
  { nome: "Copa 1978", nomeCompleto: "FIFA World Cup Argentina 1978™", ano: 1978, codigo: "WC1978", pais: "Argentina", totalStickers: 400 },
  { nome: "Copa 1982", nomeCompleto: "FIFA World Cup Spain 1982™", ano: 1982, codigo: "WC1982", pais: "Espanha", totalStickers: 427 },
  { nome: "Copa 1986", nomeCompleto: "FIFA World Cup Mexico 1986™", ano: 1986, codigo: "WC1986", pais: "México", totalStickers: 427 },
  { nome: "Copa 1990", nomeCompleto: "FIFA World Cup Italy 1990™", ano: 1990, codigo: "WC1990", pais: "Itália", totalStickers: 448 },
  { nome: "Copa 1994", nomeCompleto: "FIFA World Cup USA 1994™", ano: 1994, codigo: "WC1994", pais: "Estados Unidos", totalStickers: 444 },
  { nome: "Copa 1998", nomeCompleto: "FIFA World Cup France 1998™", ano: 1998, codigo: "WC1998", pais: "França", totalStickers: 480 },
  { nome: "Copa 2002", nomeCompleto: "FIFA World Cup Korea Japan 2002™", ano: 2002, codigo: "WC2002", pais: "Coreia/Japão", totalStickers: 576 },
  { nome: "Copa 2006", nomeCompleto: "FIFA World Cup Germany 2006™", ano: 2006, codigo: "WC2006", pais: "Alemanha", totalStickers: 597 },
  { nome: "Copa 2010", nomeCompleto: "FIFA World Cup South Africa 2010™", ano: 2010, codigo: "WC2010", pais: "África do Sul", totalStickers: 640 },
  { nome: "Copa 2014", nomeCompleto: "FIFA World Cup Brazil 2014™", ano: 2014, codigo: "WC2014", pais: "Brasil", totalStickers: 640 },
  { nome: "Copa 2018", nomeCompleto: "FIFA World Cup Russia 2018™", ano: 2018, codigo: "WC2018", pais: "Rússia", totalStickers: 682 },
  { nome: "Copa 2022", nomeCompleto: "FIFA World Cup Qatar 2022™", ano: 2022, codigo: "WC2022", pais: "Catar", totalStickers: 670 },
]

// Seções típicas de um álbum de Copa
const secoes = [
  "Introdução", "Estádios", "Grupo A", "Grupo B", "Grupo C", "Grupo D",
  "Grupo E", "Grupo F", "Grupo G", "Grupo H", "Seleções Especiais",
]

// Nomes brasileiros para clientes
const customersData = [
  { nome: "Lucas Silva", email: "lucas.silva@email.com", telefone: "(11) 99999-1234" },
  { nome: "Ana Oliveira", email: "ana.oliveira@email.com", telefone: "(21) 98888-5678" },
  { nome: "Pedro Santos", email: "pedro.santos@email.com", telefone: "(31) 97777-9012" },
  { nome: "Maria Costa", email: "maria.costa@email.com", telefone: "(41) 96666-3456" },
  { nome: "João Pereira", email: "joao.pereira@email.com", telefone: "(51) 95555-7890" },
  { nome: "Juliana Almeida", email: "juliana.almeida@email.com", telefone: "(61) 94444-2345" },
  { nome: "Rafael Souza", email: "rafael.souza@email.com", telefone: "(71) 93333-6789" },
  { nome: "Camila Rodrigues", email: "camila.rodrigues@email.com", telefone: "(81) 92222-0123" },
  { nome: "Bruno Ferreira", email: "bruno.ferreira@email.com", telefone: "(85) 91111-4567" },
  { nome: "Fernanda Lima", email: "fernanda.lima@email.com", telefone: "(19) 90000-8901" },
  { nome: "Gabriel Mendes", email: "gabriel.mendes@email.com", telefone: "(47) 99876-5432" },
  { nome: "Isabela Martins", email: "isabela.martins@email.com", telefone: "(48) 98765-4321" },
  { nome: "Thiago Barbosa", email: "thiago.barbosa@email.com", telefone: "(62) 97654-3210" },
  { nome: "Larissa Cardoso", email: "larissa.cardoso@email.com", telefone: "(27) 96543-2109" },
  { nome: "Diego Nascimento", email: "diego.nascimento@email.com", telefone: "(67) 95432-1098" },
]

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

async function seed() {
  console.log("🌱 Iniciando seed...")

  // Limpar dados existentes
  await prisma.financialEntry.deleteMany()
  await prisma.inventoryMovement.deleteMany()
  await prisma.inventoryItem.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.stickerListing.deleteMany()
  await prisma.collectionEvent.deleteMany()
  await prisma.customerMissing.deleteMany()
  await prisma.customerSticker.deleteMany()
  await prisma.customerAlbum.deleteMany()
  await prisma.customerAddress.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.sticker.deleteMany()
  await prisma.album.deleteMany()

  // 1. Criar álbuns
  console.log("📀 Criando álbuns...")
  const albums = []
  for (const data of albumsData) {
    const album = await prisma.album.create({ data })
    albums.push(album)
  }

  // 2. Criar figurinhas para os 3 álbuns mais recentes (2018, 2022, 2014)
  console.log("🃏 Criando figurinhas...")
  const activeAlbums = albums.filter(a => [2014, 2018, 2022].includes(a.ano))
  const allStickers: Awaited<ReturnType<typeof prisma.sticker.create>>[] = []

  for (const album of activeAlbums) {
    const stickersToCreate = []
    for (let i = 1; i <= album.totalStickers; i++) {
      const secaoIdx = Math.floor((i - 1) / (album.totalStickers / secoes.length))
      const tipo = Math.random() < 0.05 ? "foil" : "comum"
      stickersToCreate.push({
        albumId: album.id,
        codigo: `${i}`,
        nome: `Figurinha ${i}`,
        ordem: i,
        secao: secoes[Math.min(secaoIdx, secoes.length - 1)],
        pagina: Math.ceil(i / 12),
        tipo,
      })
    }
    // Criar em lotes
    for (let j = 0; j < stickersToCreate.length; j += 100) {
      const batch = stickersToCreate.slice(j, j + 100)
      await prisma.sticker.createMany({ data: batch })
    }

    const albumStickers = await prisma.sticker.findMany({ where: { albumId: album.id } })
    allStickers.push(...albumStickers)
  }

  // 3. Criar clientes
  console.log("👥 Criando clientes...")
  const customers = []
  for (const data of customersData) {
    const customer = await prisma.customer.create({
      data: {
        ...data,
        xp: randomInt(0, 5000),
        addresses: {
          create: {
            rua: `Rua ${randomPick(["das Flores", "São Paulo", "Rio Branco", "Independência", "XV de Novembro"])}`,
            numero: `${randomInt(1, 999)}`,
            bairro: randomPick(["Centro", "Jardim América", "Vila Nova", "Santa Cruz", "Liberdade"]),
            cidade: randomPick(["São Paulo", "Rio de Janeiro", "Curitiba", "Belo Horizonte", "Porto Alegre"]),
            estado: randomPick(["SP", "RJ", "PR", "MG", "RS"]),
            cep: `${randomInt(10000, 99999)}-${randomInt(100, 999)}`,
            principal: true,
          }
        }
      },
    })
    customers.push(customer)
  }

  // 4. Criar coleções de clientes (cada um coleciona 1-3 álbuns)
  console.log("📚 Criando coleções...")
  for (const customer of customers) {
    const numAlbums = randomInt(1, 3)
    const chosenAlbums = [...activeAlbums].sort(() => Math.random() - 0.5).slice(0, numAlbums)

    for (const album of chosenAlbums) {
      const albumStickers = allStickers.filter(s => s.albumId === album.id)
      const ownedPercent = Math.random() * 0.8 // 0-80% completo
      const ownedCount = Math.floor(albumStickers.length * ownedPercent)
      const shuffled = [...albumStickers].sort(() => Math.random() - 0.5)
      const owned = shuffled.slice(0, ownedCount)
      const missing = shuffled.slice(ownedCount)

      await prisma.customerAlbum.create({
        data: {
          customerId: customer.id,
          albumId: album.id,
          status: ownedPercent > 0.95 ? "completed" : "collecting",
          ownedCount,
          missingCount: missing.length,
          duplicateCount: Math.floor(ownedCount * 0.15),
          completionPct: Math.round(ownedPercent * 100),
          lastActivityAt: randomDate(new Date("2025-01-01"), new Date()),
        }
      })

      // Criar apenas uma amostra de figurinhas possuídas (para performance)
      const sampleOwned = owned.slice(0, Math.min(owned.length, 50))
      if (sampleOwned.length > 0) {
        await prisma.customerSticker.createMany({
          data: sampleOwned.map(s => ({
            customerId: customer.id,
            albumId: album.id,
            stickerId: s.id,
            ownedQty: randomInt(1, 3),
            duplicateQty: Math.random() < 0.3 ? randomInt(1, 2) : 0,
          }))
        })
      }

      // Amostra de figurinhas faltantes
      const sampleMissing = missing.slice(0, Math.min(missing.length, 30))
      if (sampleMissing.length > 0) {
        await prisma.customerMissing.createMany({
          data: sampleMissing.map(s => ({
            customerId: customer.id,
            albumId: album.id,
            stickerId: s.id,
          }))
        })
      }
    }
  }

  // 5. Criar pedidos
  console.log("🛒 Criando pedidos...")
  const statuses = ["pending", "paid", "shipped", "delivered", "delivered", "delivered", "cancelled"]
  const paymentMethods = ["pix", "cartao", "boleto"]

  for (let i = 0; i < 40; i++) {
    const customer = randomPick(customers)
    const album = randomPick(activeAlbums)
    const status = randomPick(statuses)
    const numItems = randomInt(1, 10)
    const unitPrice = randomInt(50, 500) // R$0.50 a R$5.00

    const order = await prisma.order.create({
      data: {
        customerId: customer.id,
        totalPriceCents: numItems * unitPrice,
        status,
        paymentMethod: randomPick(paymentMethods),
        trackingCode: status === "shipped" || status === "delivered" ? `BR${randomInt(100000000, 999999999)}` : null,
        createdAt: randomDate(new Date("2025-06-01"), new Date()),
        items: {
          create: Array.from({ length: numItems }, (_, j) => ({
            albumId: album.id,
            description: `Figurinha ${randomInt(1, album.totalStickers)} - ${album.nome}`,
            quantity: 1,
            unitPriceCents: unitPrice,
          }))
        }
      }
    })

    // Lançamento financeiro para pedidos pagos/entregues
    if (["paid", "shipped", "delivered"].includes(status)) {
      await prisma.financialEntry.create({
        data: {
          type: "receita",
          category: "venda",
          description: `Pedido #${order.id.slice(-6)} - ${customer.nome}`,
          amountCents: numItems * unitPrice,
          orderId: order.id,
          date: order.createdAt,
        }
      })
    }
  }

  // 6. Criar estoque para álbuns ativos
  console.log("📦 Criando estoque...")
  for (const album of activeAlbums) {
    const albumStickers = allStickers.filter(s => s.albumId === album.id)
    // Amostra do estoque (100 figurinhas por álbum para performance)
    const sampleStickers = albumStickers.sort(() => Math.random() - 0.5).slice(0, 100)

    for (const sticker of sampleStickers) {
      const qty = randomInt(0, 50)
      await prisma.inventoryItem.create({
        data: {
          albumId: album.id,
          stickerCode: sticker.codigo,
          stickerName: sticker.nome,
          tipo: sticker.tipo,
          quantity: qty,
          reservedQty: Math.min(randomInt(0, 5), qty),
          costCents: sticker.tipo === "foil" ? randomInt(100, 300) : randomInt(20, 80),
        }
      })
    }
  }

  // 7. Criar listings para figurinhas em estoque
  console.log("🏷️ Criando listings...")
  for (const album of activeAlbums) {
    const albumStickers = allStickers.filter(s => s.albumId === album.id).slice(0, 100)

    for (const sticker of albumStickers) {
      const qty = randomInt(0, 30)
      await prisma.stickerListing.create({
        data: {
          stickerId: sticker.id,
          albumId: album.id,
          salePriceCents: sticker.tipo === "foil" ? randomInt(200, 800) : randomInt(50, 300),
          availableQuantity: qty,
          status: qty > 0 ? "active" : "sold_out",
        }
      })
    }
  }

  // 8. Despesas diversas
  console.log("💰 Criando lançamentos financeiros...")
  const despesas = [
    { category: "compra_estoque", description: "Compra de caixa Panini - Copa 2022", amountCents: -15000 },
    { category: "compra_estoque", description: "Compra de caixa Panini - Copa 2018", amountCents: -12000 },
    { category: "compra_estoque", description: "Compra de caixa Panini - Copa 2014", amountCents: -8000 },
    { category: "frete", description: "Correios - envios do mês", amountCents: -3500 },
    { category: "embalagem", description: "Envelopes e proteções", amountCents: -1200 },
    { category: "marketing", description: "Anúncios Instagram", amountCents: -2500 },
    { category: "plataforma", description: "Assinatura Arena Cards SaaS", amountCents: -4990 },
  ]

  for (const desp of despesas) {
    await prisma.financialEntry.create({
      data: {
        type: "despesa",
        ...desp,
        date: randomDate(new Date("2025-09-01"), new Date()),
      }
    })
  }

  console.log("✅ Seed concluído!")

  const counts = {
    albums: await prisma.album.count(),
    stickers: await prisma.sticker.count(),
    customers: await prisma.customer.count(),
    customerAlbums: await prisma.customerAlbum.count(),
    orders: await prisma.order.count(),
    inventoryItems: await prisma.inventoryItem.count(),
    stickerListings: await prisma.stickerListing.count(),
    financialEntries: await prisma.financialEntry.count(),
  }
  console.log("📊 Totais:", counts)
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
