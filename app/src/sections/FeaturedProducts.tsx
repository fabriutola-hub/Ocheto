import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react';
import { CATEGORIES } from '@/data';
import { useContent } from '@/context/ContentContext';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { FavoriteArrow, FavoriteOrbit, FavoriteSeal, FavoriteSprig, FavoritesPaperEdge, FAVORITE_BACKDROPS } from '@/components/illustrations/FavoritesDetails';
import useFeaturedMotion from '@/components/featured/useFeaturedMotion';
import './FeaturedProducts.css';

const formatPrice = (price: number) => new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 }).format(price);
const formatIndex = (index: number) => String(index + 1).padStart(2, '0');

export default function FeaturedProducts() {
  const { products, featuredIds } = useContent();
  const selected = featuredIds.length ? featuredIds.map(id => products.find(product => product.id === id)).filter((product): product is Product => !!product) : ['oso-misu', 'frapuccino-ocheto', 'latte-ocheto'].map(slug => products.find(product => product.slug === slug)).filter((product): product is Product => !!product);
  const featuredProducts = selected.length ? selected : products.filter(product => product.bestseller).slice(0, 3);
  return featuredProducts.length ? <FeaturedCarousel key={featuredProducts.map(product => product.id).join(':')} featuredProducts={featuredProducts} /> : null;
}

function FeaturedCarousel({ featuredProducts }: { featuredProducts: Product[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const selectionId = useId();
  const [[currentIndex, direction], setSelection] = useState<[number, number]>([0, 1]);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const { addItem, items } = useCart();
  useFeaturedMotion(sectionRef, currentIndex, direction);

  if (featuredProducts.length === 0) return null;

  const selectProduct = (index: number) => {
    setSelection((previous) => previous[0] === index ? previous : [index, index > previous[0] ? 1 : -1]);
  };

  const paginate = (step: number) => {
    setSelection(([previous]) => [(previous + step + featuredProducts.length) % featuredProducts.length, step]);
  };

  const handleTabKeys = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % featuredProducts.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + featuredProducts.length) % featuredProducts.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = featuredProducts.length - 1;
    else return;
    event.preventDefault();
    selectProduct(nextIndex);
    sectionRef.current?.querySelector<HTMLButtonElement>(`[data-favorite-tab="${nextIndex}"]`)?.focus();
  };

  return (
    <section id="favoritos" ref={sectionRef} className="ocheto-favorites" aria-labelledby={`${selectionId}-title`}>
      <div className="favorites__inner">
        <div className="favorites__masthead favorites__reveal">
          <p className="favorites__eyebrow"><FavoriteSprig />Nuestros favoritos</p>
          <span className="favorites__masthead-note">La selección de la casa</span>
        </div>

        <header className="favorites__header">
          <h2 id={`${selectionId}-title`} className="favorites__title favorites__reveal">
            ¿Cuál es tu<br />próximo <em>antojo?</em>
          </h2>
          <div className="favorites__intro favorites__reveal">
            <p>Bebidas, postres y los pequeños detalles que hacen especial cada momento.</p>
            <span className="favorites__hand-note">Hay uno para ti.<FavoriteArrow /></span>
          </div>
        </header>

        <div className="favorites__showcase favorites__reveal">
          <div className="favorites__showcase-top">
            <span>Ocheto · Pequeños grandes antojos</span>
            <span className="favorites__counter" aria-hidden="true"><b>{formatIndex(currentIndex)}</b><span>/</span>{String(featuredProducts.length).padStart(2, '0')}</span>
          </div>

          <div className="favorites__presentation">
            <div className="favorites__stage">
              <svg className="favorites__backdrop" viewBox="0 0 500 500" fill="none" aria-hidden="true">
                <path data-favorite-backdrop d={FAVORITE_BACKDROPS[0]} fill="var(--ocheto-surface-green)" />
              </svg>
              <FavoriteOrbit />
              <div className="favorites__seal"><FavoriteSeal /></div>
              <div className="favorites__artwork-stack">
                {featuredProducts.map((product, index) => (
                  <div key={product.id} className="favorites__product-art" data-favorite-art data-active={index === currentIndex} aria-hidden={index !== currentIndex}>
                    <div className="favorites__product-float">
                      <img src={product.image} alt={product.name} loading="lazy" decoding="async" draggable={false} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="favorites__stage-note">Un favorito. Mil buenos momentos.</p>
            </div>

            <div className="favorites__details-stack">
              {featuredProducts.map((product, index) => {
                const isActive = index === currentIndex;
                const noteList = product.notes ?? product.tags.slice(0, 3);
                const isAdded = addedProductId === product.id && items.some((item) => item.id === product.id);
                const badge = product.bestseller ? 'Favorito de la casa' : product.new ? 'Recién llegado' : product.vegan ? 'Opción vegana' : 'Selección Ocheto';
                return (
                  <div key={product.id} id={`${selectionId}-panel-${index}`} role="tabpanel" aria-labelledby={`${selectionId}-tab-${index}`}
                    tabIndex={isActive ? 0 : -1} inert={!isActive} aria-hidden={!isActive}
                    className="favorites__details" data-favorite-detail data-active={isActive}>
                    <p className="favorites__category">{CATEGORIES[product.category]?.name ?? 'Ocheto Coffee'}</p>
                    <h3>{product.name}</h3>
                    <p className="favorites__description">{product.longDescription || product.description}</p>
                    {noteList.length > 0 && <ul className="favorites__notes" aria-label="Notas del producto">
                      {noteList.map((note) => <li key={note}>{note}</li>)}
                    </ul>}
                    <div className="favorites__product-badge"><FavoriteSprig /><span>{badge}</span></div>
                    <div className="favorites__order">
                      <div className="favorites__price">
                        {product.price > 0 ? <><span>Desde</span><strong>Bs {formatPrice(product.price)}</strong></> : <><span>Para tu próxima pausa</span><strong className="favorites__price-pending">Consulta el precio</strong></>}
                      </div>
                      <button type="button" className="favorites__add" aria-label={`Agregar ${product.name} al carrito`}
                        onClick={() => { addItem({ ...product, quantity: 1 }); setAddedProductId(product.id); }}>
                        <span>{isAdded ? 'Agregar otro' : 'Agregar al carrito'}</span>
                        {isAdded ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="favorites__selection">
            <div className="favorites__tabs" role="tablist" aria-label="Elige tu favorito">
              {featuredProducts.map((product, index) => (
                <button type="button" key={product.id} id={`${selectionId}-tab-${index}`} role="tab"
                  aria-selected={index === currentIndex} aria-controls={`${selectionId}-panel-${index}`}
                  tabIndex={index === currentIndex ? 0 : -1} data-favorite-tab={index}
                  onClick={() => selectProduct(index)} onKeyDown={(event) => handleTabKeys(event, index)}>
                  <span className="favorites__tab-number">{formatIndex(index)}</span>
                  <img src={product.image} alt="" loading="lazy" decoding="async" draggable={false} />
                  <span className="favorites__tab-copy"><strong>{product.name}</strong><span>{CATEGORIES[product.category]?.name ?? 'Ocheto Coffee'}</span></span>
                  <ArrowRight className="favorites__tab-arrow" size={17} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="favorites__arrows" aria-label="Cambiar producto">
              <button type="button" aria-label="Producto anterior" onClick={() => paginate(-1)}><ArrowLeft size={19} aria-hidden="true" /></button>
              <button type="button" aria-label="Producto siguiente" onClick={() => paginate(1)}><ArrowRight size={19} aria-hidden="true" /></button>
            </div>
          </div>
        </div>

        <footer className="favorites__footer favorites__reveal">
          <p>¿Y si hoy pruebas algo nuevo?</p>
          <Link to="/menu">Descubre todo el menú <ArrowRight size={17} aria-hidden="true" /></Link>
        </footer>
        <p className="favorites__announcement sr-only" role="status" aria-live="polite" aria-atomic="true">{featuredProducts[currentIndex].name}. Producto {currentIndex + 1} de {featuredProducts.length}.</p>
      </div>
      <FavoritesPaperEdge />
    </section>
  );
}
