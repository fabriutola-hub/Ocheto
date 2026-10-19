import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import MenuHero from '@/sections/menu/MenuHero';
import MenuCategories from '@/sections/menu/MenuCategories';
import MenuGrid from '@/sections/menu/MenuGrid';
import MenuCTA from '@/sections/menu/MenuCTA';
import { PRODUCTS } from '@/data';
import type { Product } from '@/types';
import { useContent } from '@/context/ContentContext';

export type MenuCategoryFilter =
  | 'all'
  | 'cafe'
  | 'specialty'
  | 'sin_cafe'
  | 'frio'
  | 'panaderia'
  | 'especialidades'
  | 'beans';

export function getFilteredProducts(filter: MenuCategoryFilter, products: Product[] = PRODUCTS): Product[] {
  if (filter === 'all') return products;
  if (filter === 'beans') {
    return products.filter((p) => p.category === 'beans' || p.category === 'merch');
  }
  return products.filter((p) => p.category === filter);
}

export function getFeaturedProduct(filter: MenuCategoryFilter, products: Product[] = PRODUCTS): Product | undefined {
  const list = getFilteredProducts(filter, products);
  return (
    list.find((p) => p.bestseller) ?? list[0]
  );
}

export default function Menu() {
  const { products } = useContent();
  const [activeCategory, setActiveCategory] = useState<MenuCategoryFilter>('all');
  const featuredProduct = useMemo(
    () => getFeaturedProduct(activeCategory, products),
    [activeCategory, products],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="pt-24 min-h-screen bg-ocheto-cream-50"
    >
      <MenuHero />
      <MenuCategories
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        featuredProduct={featuredProduct}
      />
      <MenuGrid activeCategory={activeCategory} />
      <MenuCTA />
    </motion.div>
  );
}
