"use server";

import { redirect } from "next/navigation";
import { getPrisma } from "@/lib/db/prisma";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { validateCheckout } from "@/lib/checkout/validate-checkout";
import { calculateOrderFinancials, getInitialPaymentStatus } from "@/lib/finance/rules";
import { getStoreOperationalStatus } from "@/lib/stores/schedule";
import type {
  CheckoutAddonOption,
  CheckoutProduct,
  CheckoutStore,
  OrderType,
  PaymentMethod,
} from "@/types/domain";

async function nextPublicCode() {
  const prisma = getPrisma();
  const orderCount = await prisma.order.count();

  for (let nextNumber = 1001 + orderCount; nextNumber < 9999; nextNumber += 1) {
    const publicCode = `VDB-${String(nextNumber).padStart(4, "0")}`;
    const existingOrder = await prisma.order.findUnique({
      where: { publicCode },
      select: { id: true },
    });

    if (!existingOrder) {
      return publicCode;
    }
  }

  throw new Error("Nao foi possivel gerar um codigo publico de pedido.");
}

export async function createCheckoutOrderAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user || user.role !== "CUSTOMER") {
    redirect("/login?next=/checkout");
  }

  const prisma = getPrisma();
  const orderType = String(formData.get("orderType") ?? "DELIVERY") as OrderType;
  const paymentMethod = String(formData.get("paymentMethod") ?? "PIX_MANUAL") as PaymentMethod;
  const changeForValue = String(formData.get("changeFor") ?? "").trim();
  const changeFor = paymentMethod === "CASH" && changeForValue ? Math.round(Number(changeForValue) * 100) : undefined;
  const ageConfirmed = formData.get("ageConfirmed") === "on";
  const couponCode = String(formData.get("couponCode") ?? "").trim().toUpperCase();

  const [cart, customer] = await Promise.all([
    prisma.cart.findFirst({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: true,
            addons: { include: { addonOption: { include: { addonGroup: true } } } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      include: { addresses: { include: { neighborhood: true, city: true }, take: 1 } },
    }),
  ]);

  if (!cart || !customer) {
    redirect("/checkout?error=cart-empty");
  }

  const store = await prisma.store.findUnique({
    where: { id: cart.storeId },
    include: {
      city: true,
      schedules: true,
      products: {
        where: { id: { in: cart.items.map((item) => item.productId) } },
        include: {
          addonGroups: {
            include: { options: true },
          },
        },
      },
    },
  });

  if (!store) {
    redirect("/checkout?error=store-not-found");
  }

  const coupon = couponCode ? await prisma.coupon.findUnique({ where: { code: couponCode } }) : undefined;
  const address = customer.addresses[0];
  const deliveryFeeCents = orderType === "DELIVERY" ? (address?.neighborhood?.deliveryBaseFee ?? 0) : 0;
  const minOrderExtraCents = orderType === "DELIVERY" ? (address?.neighborhood?.minOrderExtra ?? 0) : 0;
  const operational = getStoreOperationalStatus({
    status: store.status,
    manualOpen: store.isOpen,
    schedules: store.schedules,
  });
  const checkoutStore: CheckoutStore = {
    id: store.id,
    cityId: store.cityId,
    cityIsActive: store.city.isActive,
    status: store.status,
    isOpen: operational.canReceiveOrders,
    serviceMode: store.serviceMode,
    deliveryMode: store.deliveryMode,
    minOrderValueCents: store.minOrderValue + minOrderExtraCents,
    deliveryFeeCents,
    acceptsCash: store.acceptsCash,
    acceptsPixManual: store.acceptsPixManual,
    acceptsCardOnDelivery: store.acceptsCardOnDelivery,
    acceptsOnlinePayment: store.acceptsOnlinePayment,
  };

  const productsById = new Map<string, CheckoutProduct>();
  const addonsById = new Map<string, CheckoutAddonOption>();

  for (const product of store.products) {
    productsById.set(product.id, {
      id: product.id,
      storeId: product.storeId,
      name: product.name,
      description: product.description ?? undefined,
      priceCents: product.price,
      promoPriceCents: product.promoPrice ?? undefined,
      isAvailable: product.isAvailable,
      ageRestricted: product.ageRestricted,
    });

    for (const group of product.addonGroups.filter((addonGroup) => addonGroup.isActive)) {
      for (const option of group.options) {
        addonsById.set(option.id, {
          id: option.id,
          productId: product.id,
          addonGroupId: group.id,
          addonGroupName: group.name,
          name: option.name,
          priceCents: option.price,
          isAvailable: option.isAvailable,
        });
      }
    }
  }

  const cartItems = cart.items.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    addonOptionIds: item.addons.map((addon) => addon.addonOptionId),
    notes: item.notes ?? undefined,
  }));

  const checkout = validateCheckout({
    cityId: store.cityId,
    store: checkoutStore,
    orderType,
    addressId: address?.id,
    paymentMethod,
    cartItems,
    productsById,
    addonsById,
    coupon: coupon
      ? {
          code: coupon.code,
          type: coupon.type,
          value: coupon.value,
          maxDiscountCents: coupon.maxDiscount ?? undefined,
          minOrderValueCents: coupon.minOrderValue,
          startsAt: coupon.startsAt ?? undefined,
          endsAt: coupon.endsAt ?? undefined,
          usageLimit: coupon.usageLimit ?? undefined,
          usedCount: coupon.usedCount,
          storeId: coupon.storeId ?? undefined,
          isActive: coupon.isActive,
        }
      : undefined,
    ageConfirmed,
    deliveryNeighborhoodIsActive: orderType === "DELIVERY" ? Boolean(address?.city.isActive && address?.neighborhood?.isActive) : true,
  });

  const publicCode = await nextPublicCode();
  const financials = calculateOrderFinancials({
    subtotalCents: checkout.totals.subtotalCents,
    deliveryFeeCents: checkout.totals.deliveryFeeCents,
    serviceFeeCents: checkout.totals.serviceFeeCents,
    discountCents: checkout.totals.discountCents,
    totalCents: checkout.totals.totalCents,
    commissionRate: Number(store.commissionRate),
  });
  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        publicCode,
        customerId: customer.id,
        storeId: store.id,
        cityId: store.cityId,
        addressId: address?.id,
        type: orderType,
        status: "SENT_TO_STORE",
        paymentMethod,
        paymentStatus: getInitialPaymentStatus(paymentMethod),
        changeFor,
        subtotal: checkout.totals.subtotalCents,
        deliveryFee: checkout.totals.deliveryFeeCents,
        serviceFee: checkout.totals.serviceFeeCents,
        discount: checkout.totals.discountCents,
        total: checkout.totals.totalCents,
        platformCommissionAmount: financials.platformCommissionAmountCents,
        merchantNetAmount: financials.merchantNetAmountCents,
        customerName: customer.name,
        customerPhone: customer.phone,
        addressSnapshot: address
          ? {
              city: address.city.name,
              neighborhood: address.neighborhood?.name,
              street: address.street,
              number: address.number,
              reference: address.reference,
            }
          : undefined,
        ageCheckRequired: checkout.ageCheckRequired,
        items: {
          create: checkout.items.map((item) => {
            const product = productsById.get(item.product.id);
            const sourceCartItem = cart.items.find((cartItem) => cartItem.productId === item.product.id);
            const selectedAddons = sourceCartItem?.addons.map((addon) => addon.addonOption);

            return {
              productId: item.product.id,
              nameSnapshot: product?.name ?? item.product.name,
              descriptionSnapshot: product?.description,
              unitPrice: item.unitPriceCents,
              quantity: item.quantity,
              notes: sourceCartItem?.notes,
              total: item.totalCents,
              addons: {
                create: (selectedAddons ?? []).map((addon) => ({
                  addonOptionId: addon.id,
                  addonGroupNameSnapshot: addon.addonGroup.name,
                  optionNameSnapshot: addon.name,
                  price: addon.price,
                  quantity: 1,
                })),
              },
            };
          }),
        },
        statusEvents: {
          create: [{ status: "SENT_TO_STORE", actorId: customer.id, reason: "Checkout inicial" }],
        },
      },
    });

    await tx.cart.delete({ where: { id: cart.id } });

    if (coupon) {
      await tx.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
    }

    return createdOrder;
  });

  redirect(`/pedido/${order.publicCode}`);
}
