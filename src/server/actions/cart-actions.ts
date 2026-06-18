"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/domain-error";
import { normalizeCartQuantity } from "@/lib/cart/rules";
import { getStoreOperationalStatus } from "@/lib/stores/schedule";

export async function addCartItemAction(formData: FormData) {
  const user = await getCurrentSessionUser();

  if (!user || user.role !== "CUSTOMER") {
    redirect("/login?next=/delivery");
  }

  const prisma = getPrisma();
  const storeSlug = String(formData.get("storeSlug") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const quantity = normalizeCartQuantity(formData.get("quantity"));
  const notes = String(formData.get("notes") ?? "").trim() || undefined;
  const addonOptionIds = formData.getAll("addonOptionId").map(String).filter(Boolean);

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      store: { include: { schedules: true } },
      addonGroups: {
        include: { options: true },
      },
    },
  });

  if (!product || product.store.slug !== storeSlug || !product.isAvailable) {
    throw new DomainError("PRODUCT_UNAVAILABLE", "Produto indisponivel.");
  }

  const operational = getStoreOperationalStatus({
    status: product.store.status,
    manualOpen: product.store.isOpen,
    schedules: product.store.schedules,
  });

  if (!operational.canReceiveOrders) {
    throw new DomainError("STORE_CLOSED", operational.reason);
  }

  const validAddonIds = new Set(
    product.addonGroups.flatMap((group) =>
      group.isActive ? group.options.filter((option) => option.isAvailable).map((option) => option.id) : [],
    ),
  );
  const selectedAddonIds = addonOptionIds.filter((addonId) => validAddonIds.has(addonId));

  await prisma.$transaction(async (tx) => {
    const existingCart = await tx.cart.findFirst({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { updatedAt: "desc" },
    });

    if (existingCart && existingCart.storeId !== product.storeId) {
      await tx.cart.delete({ where: { id: existingCart.id } });
    }

    const cart =
      existingCart && existingCart.storeId === product.storeId
        ? existingCart
        : await tx.cart.create({ data: { userId: user.id, storeId: product.storeId } });

    const cartItem = await tx.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        quantity,
        notes,
      },
    });

    if (selectedAddonIds.length > 0) {
      await tx.cartItemAddon.createMany({
        data: selectedAddonIds.map((addonOptionId) => ({
          cartItemId: cartItem.id,
          addonOptionId,
          quantity: 1,
        })),
      });
    }
  });

  revalidatePath(`/lojas/${storeSlug}`);
  revalidatePath("/checkout");
  redirect(`/lojas/${storeSlug}?cart=updated&item=${product.slug}`);
}

export async function clearCartAction() {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login?next=/checkout");
  }

  await getPrisma().cart.deleteMany({ where: { userId: user.id } });
  revalidatePath("/checkout");
  redirect("/delivery");
}
