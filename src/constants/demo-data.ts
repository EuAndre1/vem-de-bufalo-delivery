export const cities = [
  { id: "soure", name: "Soure", state: "PA" },
  { id: "salvaterra", name: "Salvaterra", state: "PA" },
] as const;

export const categories = [
  "Lanches",
  "Pizza",
  "Restaurante",
  "Conveniência",
  "Bebidas",
  "Açaí e sobremesas",
  "Mercado",
  "Outros",
];

export const stores = [
  {
    id: "store-bufalo-burguer",
    slug: "demo-bufalo-burguer",
    name: "Búfalo Burguer",
    category: "Lanches",
    city: "Soure",
    description: "Hambúrguer artesanal, batata crocante e bebidas geladas.",
    rating: 4.8,
    deliveryFeeCents: 500,
    minOrderValueCents: 2500,
    avgPrepTimeMinutes: 35,
    isOpen: true,
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
    accepts: ["Pix", "Dinheiro", "Cartão na entrega"],
  },
  {
    id: "store-marajo-acai",
    slug: "demo-marajo-acai",
    name: "Marajó Açaí",
    category: "Açaí e sobremesas",
    city: "Salvaterra",
    description: "Açaí grosso, cupuaçu, toppings e combos para praia.",
    rating: 4.7,
    deliveryFeeCents: 600,
    minOrderValueCents: 1800,
    avgPrepTimeMinutes: 25,
    isOpen: true,
    imageUrl:
      "https://images.unsplash.com/photo-1590080874088-eec64895b423?auto=format&fit=crop&w=1200&q=80",
    accepts: ["Pix", "Dinheiro"],
  },
  {
    id: "store-praia-bebidas",
    slug: "demo-praia-bebidas",
    name: "Praia Bebidas",
    category: "Bebidas",
    city: "Soure",
    description: "Depósito com gelo, bebidas e conveniência. Conferir documento.",
    rating: 4.6,
    deliveryFeeCents: 700,
    minOrderValueCents: 3000,
    avgPrepTimeMinutes: 30,
    isOpen: false,
    imageUrl:
      "https://images.unsplash.com/photo-1605270012917-bf157c5a9541?auto=format&fit=crop&w=1200&q=80",
    accepts: ["Pix", "Dinheiro", "Cartão na entrega"],
  },
];

export const products = [
  {
    id: "prod-bufalo-classico",
    storeSlug: "demo-bufalo-burguer",
    name: "Búfalo clássico",
    description: "Pão brioche, hambúrguer artesanal, queijo, salada e molho da casa.",
    priceCents: 2890,
    promoPriceCents: 2490,
    ageRestricted: false,
  },
  {
    id: "prod-combo-praia",
    storeSlug: "demo-bufalo-burguer",
    name: "Combo praia",
    description: "Burger, batata individual e refrigerante.",
    priceCents: 3990,
    ageRestricted: false,
  },
  {
    id: "prod-cerveja",
    storeSlug: "demo-bufalo-burguer",
    name: "Long neck gelada",
    description: "Produto restrito para maiores de 18 anos.",
    priceCents: 990,
    ageRestricted: true,
  },
];

export const demoOrder = {
  publicCode: "VDB-1024",
  storeName: "Búfalo Burguer",
  customerName: "Cliente visitante",
  city: "Soure",
  status: "PREPARING",
  totalCents: 6380,
  paymentMethod: "PIX_MANUAL",
  ageCheckRequired: true,
} as const;
