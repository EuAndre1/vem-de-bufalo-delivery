import { PrismaClient, type City, type GlobalCategory, type Store } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { assertDemoSeedAllowed } from "../src/lib/seed/demo-safety";
import { canDeleteDemoOperationalData, seedModeFromArgs, shouldCreateDemoAccounts } from "../src/lib/seed/mode";

const prisma = new PrismaClient();
const seedMode = seedModeFromArgs(process.argv.slice(2), process.env.SEED_MODE);

const categories = [
  ["Lanches", "lanches", "burger"],
  ["Pizza", "pizza", "pizza"],
  ["Restaurante", "restaurante", "utensils"],
  ["Conveniência", "conveniencia", "shopping-bag"],
  ["Bebidas", "bebidas", "beer"],
  ["Açaí e sobremesas", "acai-e-sobremesas", "ice-cream"],
  ["Mercado", "mercado", "store"],
  ["Outros", "outros", "sparkles"],
] as const;

async function upsertCity(name: string) {
  return prisma.city.upsert({
    where: { name_state: { name, state: "PA" } },
    update: { isActive: true },
    create: { name, state: "PA", isActive: true },
  });
}

async function upsertNeighborhoods(city: City, names: Array<[string, number]>) {
  for (let index = 0; index < names.length; index += 1) {
    const [name, deliveryBaseFee] = names[index];
    await prisma.neighborhood.upsert({
      where: { cityId_name: { cityId: city.id, name } },
      update: { deliveryBaseFee, minOrderExtra: 0, estimatedDeliveryMinutes: 0, sortOrder: index + 1, isActive: true },
      create: { cityId: city.id, name, deliveryBaseFee, minOrderExtra: 0, estimatedDeliveryMinutes: 0, sortOrder: index + 1, isActive: true },
    });
  }
}

async function upsertCategories() {
  const result: Record<string, GlobalCategory> = {};

  for (let index = 0; index < categories.length; index += 1) {
    const [name, slug, icon] = categories[index];
    result[slug] = await prisma.globalCategory.upsert({
      where: { slug },
      update: { name, icon, sortOrder: index + 1, isActive: true },
      create: { name, slug, icon, sortOrder: index + 1, isActive: true },
    });
  }

  return result;
}

async function upsertStore(input: {
  ownerId: string;
  cityId: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  deliveryMode?: "OWN_DELIVERY" | "PLATFORM_DELIVERY" | "BOTH" | "PICKUP_ONLY";
  minOrderValue: number;
  avgPrepTimeMinutes: number;
  pixKey: string;
}) {
  return prisma.store.upsert({
    where: { slug: input.slug },
    update: {
      ownerId: input.ownerId,
      cityId: input.cityId,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description,
      phone: null,
      whatsapp: null,
      logoUrl: null,
      coverUrl: null,
      status: "ACTIVE",
      isOpen: true,
      serviceMode: "DELIVERY_AND_PICKUP",
      deliveryMode: input.deliveryMode ?? "OWN_DELIVERY",
      minOrderValue: input.minOrderValue,
      avgPrepTimeMinutes: input.avgPrepTimeMinutes,
      acceptsCash: true,
      acceptsPixManual: true,
      acceptsCardOnDelivery: true,
      acceptsOnlinePayment: false,
      pixKey: input.pixKey,
    },
    create: {
      ownerId: input.ownerId,
      cityId: input.cityId,
      categoryId: input.categoryId,
      name: input.name,
      slug: input.slug,
      description: input.description,
      status: "ACTIVE",
      isOpen: true,
      deliveryMode: input.deliveryMode ?? "OWN_DELIVERY",
      minOrderValue: input.minOrderValue,
      avgPrepTimeMinutes: input.avgPrepTimeMinutes,
      acceptsCash: true,
      acceptsPixManual: true,
      acceptsCardOnDelivery: true,
      pixKey: input.pixKey,
    },
  });
}

async function upsertProductCategory(store: Store, name: string, sortOrder = 1) {
  return prisma.productCategory.upsert({
    where: { storeId_name: { storeId: store.id, name } },
    update: { sortOrder, isActive: true },
    create: { storeId: store.id, name, sortOrder, isActive: true },
  });
}

async function upsertProduct(input: {
  store: Store;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  promoPrice?: number;
  ageRestricted?: boolean;
}) {
  return prisma.product.upsert({
    where: { storeId_slug: { storeId: input.store.id, slug: input.slug } },
    update: {
      name: input.name,
      description: input.description,
      price: input.price,
      promoPrice: input.promoPrice,
      ageRestricted: input.ageRestricted ?? false,
      isAvailable: true,
    },
    create: {
      storeId: input.store.id,
      categoryId: input.categoryId,
      name: input.name,
      slug: input.slug,
      description: input.description,
      price: input.price,
      promoPrice: input.promoPrice,
      ageRestricted: input.ageRestricted ?? false,
      isAvailable: true,
    },
  });
}

async function cleanupDemoOperationalData() {
  await prisma.order.deleteMany({
    where: {
      OR: [
        {
          customer: {
            email: {
              in: [
                "cliente@vemdebufalo.local",
                "admin@vemdebufalo.local",
                "lojista@vemdebufalo.local",
                "outrolojista@vemdebufalo.local",
                "entregador@vemdebufalo.local",
                "outroentregador@vemdebufalo.local",
              ],
            },
          },
        },
        {
          store: {
            slug: {
              in: [
                "pizzaria-marajoara",
                "demo-bufalo-burguer",
                "conveniencia-central",
                "deposito-gelada-marajo",
              ],
            },
          },
        },
        { store: { slug: { startsWith: "loja-onboarding-" } } },
      ],
    },
  });

  await prisma.product.deleteMany({
    where: {
      OR: [
        { name: { startsWith: "Suco e2e" } },
        { slug: { startsWith: "suco-e2e" } },
      ],
    },
  });

  await prisma.productCategory.deleteMany({
    where: { name: { startsWith: "Teste E2E" } },
  });

  await prisma.store.deleteMany({
    where: { slug: { startsWith: "loja-onboarding-" } },
  });

  await prisma.user.deleteMany({
    where: {
      OR: [
        { name: { startsWith: "Usuario Governanca" } },
        { email: { startsWith: "governanca-" } },
      ],
    },
  });

  await prisma.neighborhood.deleteMany({
    where: { name: { startsWith: "Bairro Teste" } },
  });

  await prisma.city.deleteMany({
    where: { name: { startsWith: "Cidade Teste" } },
  });

  await prisma.globalCategory.deleteMany({
    where: {
      OR: [
        { name: { startsWith: "Categoria " } },
        { slug: { startsWith: "categoria-" } },
      ],
    },
  });
}

async function upsertDefaultSchedule(store: Store) {
  await prisma.storeSchedule.deleteMany({ where: { storeId: store.id } });

  for (let weekday = 0; weekday <= 6; weekday += 1) {
    await prisma.storeSchedule.create({
      data: {
        storeId: store.id,
        weekday,
        openTime: "00:00",
        closeTime: "23:59",
        isClosed: false,
      },
    });
  }
}

async function main() {
  if (shouldCreateDemoAccounts(seedMode)) {
    assertDemoSeedAllowed(process.env.DATABASE_URL);
  }

  if (canDeleteDemoOperationalData(seedMode)) {
    await cleanupDemoOperationalData();
  }

  const [soure, salvaterra] = await Promise.all([upsertCity("Soure"), upsertCity("Salvaterra")]);

  await upsertNeighborhoods(soure, [
    ["Centro", 500],
    ["Pesqueiro", 900],
    ["Pacoval", 700],
  ]);
  await upsertNeighborhoods(salvaterra, [
    ["Centro", 600],
    ["Joanes", 1200],
    ["Caju", 800],
  ]);

  const categoryBySlug = await upsertCategories();

  const defaultSettings = [
    ["platform.public_name", "Vem de Bufalo"],
    ["support.whatsapp", ""],
    ["support.email", ""],
    ["finance.default_commission_percent", "10"],
    ["finance.default_service_fee", "0"],
    ["payment.platform_pix_key", ""],
    ["payment.pix_manual_message", "Envie o comprovante apos concluir o pedido."],
    ["operations.closed_store_policy", "show_closed"],
    ["operations.public_merchant_signup", "false"],
  ] as const;

  for (const [key, value] of defaultSettings) {
    await prisma.platformSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  if (!shouldCreateDemoAccounts(seedMode)) {
    await prisma.auditLog.create({
      data: {
        action: "SEED_EXECUTED",
        entity: "PlatformSetting",
        entityId: "minimal",
        metadata: { scope: "minimal", mode: seedMode },
      },
    });
    return;
  }

  const demoPasswordHash = await hashPassword("VemDeBufalo@2026");

  const admin = await prisma.user.upsert({
    where: { phone: "+5591999990000" },
    update: { role: "ADMIN", passwordHash: demoPasswordHash },
    create: {
      name: "Admin Vem de Búfalo",
      phone: "+5591999990000",
      email: "admin@vemdebufalo.local",
      role: "ADMIN",
      passwordHash: demoPasswordHash,
    },
  });

  const customer = await prisma.user.upsert({
    where: { phone: "+5591999990003" },
    update: { role: "CUSTOMER", passwordHash: demoPasswordHash },
    create: {
      name: "Cliente Demo",
      phone: "+5591999990003",
      email: "cliente@vemdebufalo.local",
      role: "CUSTOMER",
      passwordHash: demoPasswordHash,
    },
  });

  const owner = await prisma.user.upsert({
    where: { phone: "+5591999990001" },
    update: { role: "MERCHANT_OWNER", passwordHash: demoPasswordHash },
    create: {
      name: "Operador Búfalo",
      phone: "+5591999990001",
      email: "lojista@vemdebufalo.local",
      role: "MERCHANT_OWNER",
      passwordHash: demoPasswordHash,
    },
  });

  const otherMerchant = await prisma.user.upsert({
    where: { phone: "+5591999990004" },
    update: { role: "MERCHANT_STAFF", passwordHash: demoPasswordHash },
    create: {
      name: "Operador Pizzaria",
      phone: "+5591999990004",
      email: "outrolojista@vemdebufalo.local",
      role: "MERCHANT_STAFF",
      passwordHash: demoPasswordHash,
    },
  });

  const courierUser = await prisma.user.upsert({
    where: { phone: "+5591999990002" },
    update: { role: "COURIER", passwordHash: demoPasswordHash },
    create: {
      name: "Entregador Parceiro",
      phone: "+5591999990002",
      email: "entregador@vemdebufalo.local",
      role: "COURIER",
      passwordHash: demoPasswordHash,
    },
  });

  const otherCourierUser = await prisma.user.upsert({
    where: { phone: "+5591999990005" },
    update: { role: "COURIER", passwordHash: demoPasswordHash },
    create: {
      name: "Entregador Reserva",
      phone: "+5591999990005",
      email: "outroentregador@vemdebufalo.local",
      role: "COURIER",
      passwordHash: demoPasswordHash,
    },
  });

  const courier = await prisma.courier.upsert({
    where: { userId: courierUser.id },
    update: { cityId: soure.id, status: "ACTIVE", phone: courierUser.phone },
    create: {
      userId: courierUser.id,
      cityId: soure.id,
      status: "ACTIVE",
      vehicleType: "Moto",
      phone: courierUser.phone,
    },
  });

  await prisma.courier.upsert({
    where: { userId: otherCourierUser.id },
    update: { cityId: soure.id, status: "ACTIVE", phone: otherCourierUser.phone },
    create: {
      userId: otherCourierUser.id,
      cityId: soure.id,
      status: "ACTIVE",
      vehicleType: "Moto",
      phone: otherCourierUser.phone,
    },
  });

  await prisma.cart.deleteMany({
    where: {
      OR: [
        { userId: admin.id },
        { userId: customer.id },
        { userId: owner.id },
        { userId: otherMerchant.id },
        { userId: courierUser.id },
        { userId: otherCourierUser.id },
      ],
    },
  });

  const stores = [
    await upsertStore({
      ownerId: owner.id,
      cityId: soure.id,
      categoryId: categoryBySlug.pizza.id,
      name: "Pizzaria Marajoara",
      slug: "pizzaria-marajoara",
      description: "Pizzas grandes para entrega e retirada em Soure.",
      minOrderValue: 3500,
      avgPrepTimeMinutes: 45,
      pixKey: "pizza@vemdebufalo.local",
    }),
    await upsertStore({
      ownerId: owner.id,
      cityId: soure.id,
      categoryId: categoryBySlug.lanches.id,
      name: "Lanche do Porto",
      slug: "demo-bufalo-burguer",
      description: "Hambúrguer artesanal, batata crocante e bebidas geladas.",
      minOrderValue: 2500,
      avgPrepTimeMinutes: 35,
      pixKey: "lanche@vemdebufalo.local",
    }),
    await upsertStore({
      ownerId: owner.id,
      cityId: salvaterra.id,
      categoryId: categoryBySlug.conveniencia.id,
      name: "Conveniência Central",
      slug: "conveniencia-central",
      description: "Itens rápidos, snacks, gelo e bebidas sem álcool.",
      minOrderValue: 2000,
      avgPrepTimeMinutes: 25,
      pixKey: "conveniencia@vemdebufalo.local",
    }),
    await upsertStore({
      ownerId: owner.id,
      cityId: soure.id,
      categoryId: categoryBySlug.bebidas.id,
      name: "Depósito Gelada Marajó",
      slug: "deposito-gelada-marajo",
      description: "Bebidas geladas com conferência obrigatória de documento.",
      minOrderValue: 3000,
      avgPrepTimeMinutes: 30,
      pixKey: "bebidas@vemdebufalo.local",
    }),
  ];

  for (const store of stores) {
    await prisma.storeMember.upsert({
      where: { storeId_userId: { storeId: store.id, userId: owner.id } },
      update: { role: "OWNER" },
      create: { storeId: store.id, userId: owner.id, role: "OWNER" },
    });
    await upsertDefaultSchedule(store);
  }

  await prisma.storeMember.upsert({
    where: { storeId_userId: { storeId: stores[0].id, userId: otherMerchant.id } },
    update: { role: "STAFF" },
    create: { storeId: stores[0].id, userId: otherMerchant.id, role: "STAFF" },
  });

  const burgerCategory = await upsertProductCategory(stores[1], "Hambúrgueres");
  const burger = await upsertProduct({
    store: stores[1],
    categoryId: burgerCategory.id,
    name: "Búfalo clássico",
    slug: "bufalo-classico",
    description: "Pão brioche, hambúrguer artesanal, queijo e molho da casa.",
    price: 2890,
    promoPrice: 2490,
  });
  const beer = await upsertProduct({
    store: stores[1],
    categoryId: burgerCategory.id,
    name: "Long neck gelada",
    slug: "long-neck-gelada",
    description: "Produto restrito para maiores de 18 anos.",
    price: 990,
    ageRestricted: true,
  });

  const addonGroup = await prisma.addonGroup.upsert({
    where: { id: "seed-burger-addons" },
    update: {
      productId: burger.id,
      name: "Adicionais",
      isActive: true,
      required: false,
      minSelect: 0,
      maxSelect: 3,
    },
    create: {
      id: "seed-burger-addons",
      productId: burger.id,
      name: "Adicionais",
      isActive: true,
      required: false,
      minSelect: 0,
      maxSelect: 3,
    },
  });

  const cheeseAddon = await prisma.addonOption.upsert({
    where: { id: "seed-extra-cheese" },
    update: { addonGroupId: addonGroup.id, name: "Queijo extra", price: 300, isAvailable: true },
    create: {
      id: "seed-extra-cheese",
      addonGroupId: addonGroup.id,
      name: "Queijo extra",
      price: 300,
      isAvailable: true,
    },
  });

  const pizzaCategory = await upsertProductCategory(stores[0], "Pizzas");
  await upsertProduct({
    store: stores[0],
    categoryId: pizzaCategory.id,
    name: "Pizza marajoara",
    slug: "pizza-marajoara",
    description: "Mussarela, charque desfiada, cebola roxa e cheiro-verde.",
    price: 5890,
  });

  await prisma.coupon.upsert({
    where: { code: "MAR AJO10".replace(" ", "") },
    update: { type: "PERCENT", value: 10, minOrderValue: 3000, isActive: true },
    create: {
      code: "MARAJO10",
      type: "PERCENT",
      value: 10,
      maxDiscount: 1500,
      minOrderValue: 3000,
      usageLimit: 100,
      isActive: true,
    },
  });

  await prisma.banner.upsert({
    where: { id: "seed-home-banner" },
    update: {
      title: "Peça dos negócios locais",
      subtitle: "Soure e Salvaterra em uma experiência única.",
      cityId: soure.id,
      isActive: true,
    },
    create: {
      id: "seed-home-banner",
      title: "Peça dos negócios locais",
      subtitle: "Soure e Salvaterra em uma experiência única.",
      cityId: soure.id,
      sortOrder: 1,
      isActive: true,
    },
  });

  await prisma.platformSetting.upsert({
    where: { key: "pix_manual_default_flow" },
    update: { value: { initialOrderStatus: "SENT_TO_STORE" } },
    create: {
      key: "pix_manual_default_flow",
      value: { initialOrderStatus: "SENT_TO_STORE" },
    },
  });

  await prisma.platformSetting.upsert({
    where: { key: "default_finance_rules" },
    update: {
      value: {
        defaultCommissionRate: 0.1,
        commissionBase: "subtotal_minus_discount",
        pixManual: "Usar chave Pix da loja quando cadastrada.",
      },
    },
    create: {
      key: "default_finance_rules",
      value: {
        defaultCommissionRate: 0.1,
        commissionBase: "subtotal_minus_discount",
        pixManual: "Usar chave Pix da loja quando cadastrada.",
      },
    },
  });

  const centroSoure = await prisma.neighborhood.findFirstOrThrow({
    where: { cityId: soure.id, name: "Centro" },
  });

  const address = await prisma.address.upsert({
    where: { id: "seed-customer-address" },
    update: {
      userId: customer.id,
      cityId: soure.id,
      neighborhoodId: centroSoure.id,
      label: "Casa",
      street: "Rua Principal",
      number: "100",
      reference: "Próximo à praça principal",
    },
    create: {
      id: "seed-customer-address",
      userId: customer.id,
      cityId: soure.id,
      neighborhoodId: centroSoure.id,
      label: "Casa",
      street: "Rua Principal",
      number: "100",
      reference: "Próximo à praça principal",
    },
  });

  await prisma.order.deleteMany({ where: { publicCode: { in: ["VDB-1001", "VDB-1024"] } } });
  const demoSubtotal = 3780;
  const demoDeliveryFee = centroSoure.deliveryBaseFee;
  const demoDiscount = 0;
  const demoTotal = demoSubtotal + demoDeliveryFee;
  const demoCommission = Math.round((demoSubtotal - demoDiscount) * 0.1);
  const demoNet = Math.max(0, demoTotal - demoDeliveryFee - demoCommission);

  const demoOrder = await prisma.order.create({
    data: {
      publicCode: "VDB-1024",
      customerId: customer.id,
      storeId: stores[1].id,
      cityId: soure.id,
      addressId: address.id,
      type: "DELIVERY",
      status: "SENT_TO_STORE",
      paymentMethod: "PIX_MANUAL",
      paymentStatus: "WAITING_CONFIRMATION",
      subtotal: demoSubtotal,
      deliveryFee: demoDeliveryFee,
      serviceFee: 0,
      discount: demoDiscount,
      total: demoTotal,
      platformCommissionAmount: demoCommission,
      merchantNetAmount: demoNet,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerNote: "Pedido demo criado pelo seed.",
      addressSnapshot: {
        city: "Soure",
        neighborhood: "Centro",
        street: "Rua Principal",
        number: "100",
        reference: "Próximo à praça principal",
      },
      ageCheckRequired: true,
      items: {
        create: [
          {
            productId: burger.id,
            nameSnapshot: burger.name,
            descriptionSnapshot: burger.description,
            unitPrice: burger.promoPrice ?? burger.price,
            quantity: 1,
            total: (burger.promoPrice ?? burger.price) + cheeseAddon.price,
            addons: {
              create: [
                {
                  addonOptionId: cheeseAddon.id,
                  addonGroupNameSnapshot: addonGroup.name,
                  optionNameSnapshot: cheeseAddon.name,
                  price: cheeseAddon.price,
                  quantity: 1,
                },
              ],
            },
          },
          {
            productId: beer.id,
            nameSnapshot: beer.name,
            descriptionSnapshot: beer.description,
            unitPrice: beer.price,
            quantity: 1,
            total: beer.price,
          },
        ],
      },
      statusEvents: {
        create: [{ status: "SENT_TO_STORE", actorId: customer.id, reason: "Seed demo" }],
      },
    },
  });

  const demoDelivery = await prisma.delivery.create({
    data: {
      orderId: demoOrder.id,
      courierId: courier.id,
      status: "ASSIGNED",
      assignedAt: new Date(),
      notes: "Entrega atribuida pelo seed.",
    },
  });

  await prisma.deliveryStatusEvent.create({
    data: {
      deliveryId: demoDelivery.id,
      status: "ASSIGNED",
      actorId: admin.id,
      reason: "Seed demo",
      metadata: { source: "seed" },
    },
  });

  await prisma.paymentEvent.create({
    data: {
      orderId: demoOrder.id,
      actorId: customer.id,
      type: "RECEIPT_REGISTERED",
      fromStatus: "WAITING_CONFIRMATION",
      toStatus: "WAITING_CONFIRMATION",
      paymentMethod: "PIX_MANUAL",
      amount: demoOrder.total,
      notes: "Seed demo aguardando confirmacao Pix.",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "SEED_EXECUTED",
      entity: "PlatformSetting",
      entityId: "pix_manual_default_flow",
      metadata: { scope: "demo-operational-data", mode: seedMode },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
