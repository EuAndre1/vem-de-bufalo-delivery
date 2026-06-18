export function getPublicStoreCategoryName(category: { name: string; isActive: boolean } | null | undefined) {
  if (!category?.isActive) {
    return "Outros";
  }
  return category.name;
}
