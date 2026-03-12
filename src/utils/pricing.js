export const resolveDisplayPricing = (entity) => {
  const fallbackPrice = Number(entity?.price ?? 0);
  const discountedPrice = entity?.discountedPrice !== undefined
    ? Number(entity.discountedPrice)
    : undefined;
  const originalPrice = Number(entity?.originalPrice ?? fallbackPrice);
  const inferredHasDiscount = Boolean(
    discountedPrice !== undefined &&
      discountedPrice > 0 &&
      originalPrice > discountedPrice
  );
  const discountEnabled = Boolean(entity?.discountEnable || inferredHasDiscount);
  const finalPrice = Number(
    entity?.finalPrice ??
      (discountEnabled && discountedPrice !== undefined
        ? discountedPrice
        : fallbackPrice)
  );
  const hasDiscount = Boolean(
    discountEnabled &&
      discountedPrice !== undefined &&
      originalPrice > finalPrice
  );

  return {
    finalPrice,
    originalPrice,
    discountedPrice,
    hasDiscount,
  };
};
