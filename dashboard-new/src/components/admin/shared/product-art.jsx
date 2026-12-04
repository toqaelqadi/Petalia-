import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getGift, renderGift } from '@/data/gifts';
import { FLOWER_KEYS, bq, flower } from '@/lib/flowerSvg';
import { PRODUCT_ART_DEFAULTS } from '@/lib/petalia/constants';
import SvgArt from './svg-art';

const GIFT_ART = {
  chocolate: { id: 'choc', selection: [3, 0, 0] },
  giftbox: { id: 'box', selection: [1, 0] },
  candle: { id: 'candle', selection: [0, 0] },
  bear: { id: 'bear', selection: [0, 0, 0] },
  card: { id: 'card', selection: [0] },
  mug: { id: 'mug', selection: [0, 0] },
};

function getIllustration(product) {
  const defaults = PRODUCT_ART_DEFAULTS[product.category] ?? PRODUCT_ART_DEFAULTS.flower;
  const art = product.art ?? defaults.art;

  if (product.category === 'gift') {
    const config = GIFT_ART[art] ?? GIFT_ART.giftbox;
    return renderGift(getGift(config.id), config.selection);
  }

  if (product.category === 'bouquet') {
    const flowerKey = FLOWER_KEYS.includes(art) ? art : defaults.art;
    return bq([
      product.name,
      product.description,
      product.price,
      Array(10).fill(flowerKey),
      '#F3EAD9',
      product.tint || defaults.tint,
      '#D9B15C',
    ]);
  }

  return flower(FLOWER_KEYS.includes(art) ? art : defaults.art);
}

export function ProductArt({ product, className }) {
  const [hasImageError, setHasImageError] = useState(false);
  const imageUrl = product.images?.[0];

  if (imageUrl && !hasImageError) {
    return (
      <img
        src={imageUrl}
        alt={product.name}
        className={cn('h-full w-full object-cover', className)}
        onError={() => setHasImageError(true)}
      />
    );
  }

  const defaults = PRODUCT_ART_DEFAULTS[product.category] ?? PRODUCT_ART_DEFAULTS.flower;

  return (
    <div
      role="img"
      aria-label={`${product.name} illustration`}
      className={cn('flex h-full w-full items-center justify-center', className)}
      style={{ background: product.tint || defaults.tint }}
    >
      <SvgArt className="pt-product-art__svg" html={getIllustration(product)} />
    </div>
  );
}
