import { Search, Star, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Product, ProductCategory } from '../types';
import { formatBRL } from '../utils/formatters';
import { VisualMedia } from './VisualMedia';

interface CatalogViewProps {
  products: Product[];
  allowBackorders?: boolean;
  selectedCategory: ProductCategory | 'Todos';
  onCategoryChange: (cat: ProductCategory | 'Todos') => void;
  onAddProduct: (product: Product, qty?: number) => void;
  selectedProduct: Product | null;
  onSelectProduct: (product: Product | null) => void;
}

const CATEGORIES: (ProductCategory | 'Todos')[] = [
  'Todos',
  'Hardware',
  'Softwares',
  'Hospedagem & Cloud',
  'Periféricos & Redes',
];

export function CatalogView({
  products,
  allowBackorders = false,
  selectedCategory,
  onCategoryChange,
  onAddProduct,
  selectedProduct,
  onSelectProduct,
}: CatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [detailQty, setDetailQty] = useState(1);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (!product.active) return false;
      if (selectedCategory !== 'Todos' && product.category !== selectedCategory) return false;
      if (onlyOffers && !product.onSale) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [products, searchQuery, selectedCategory, onlyOffers, sortBy]);

  const openDetail = (product: Product) => {
    setDetailQty(1);
    onSelectProduct(product);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-blue-700">Loja Oficial de Tecnologia</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Catálogo de Produtos, Softwares e Cloud
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Hardware corporativo, licenças oficiais, infraestrutura de redes e planos
          gerenciados de hospedagem com nota fiscal e garantia técnica.
        </p>
      </div>

      {/* Barra de Filtros */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nome, marca ou SKU..."
              aria-label="Buscar produtos no catálogo"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyOffers((prev) => !prev)}
            className={`h-10 rounded-lg border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              onlyOffers
                ? 'border-blue-700 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Somente Ofertas
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Ordenar catálogo"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-blue-700 focus:outline-none"
          >
            <option value="relevance">Ordenar: Relevância</option>
            <option value="price-asc">Menor Preço</option>
            <option value="price-desc">Maior Preço</option>
            <option value="rating">Melhor Avaliação</option>
          </select>
        </div>
      </div>

      {/* Contagem */}
      <p className="mt-6 text-xs text-slate-500">
        Exibindo <span className="tabular-nums font-semibold text-slate-800">{filteredProducts.length}</span>{' '}
        {filteredProducts.length === 1 ? 'item' : 'itens'}
      </p>

      {/* Grade de Produtos */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            Nenhum produto encontrado para este filtro
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Ajuste os termos de busca ou limpe o filtro de categoria.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('Todos');
              setSearchQuery('');
              setOnlyOffers(false);
            }}
            className="mt-5 h-10 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Limpar Filtros
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => openDetail(product)}
                className="block w-full text-left"
              >
                <VisualMedia
                  src={product.image}
                  alt={product.name}
                  visualKind={product.visualKind}
                />
              </button>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">{product.sku}</span>
                    {product.onSale && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">Oferta</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openDetail(product)}
                    className="mt-2 block text-left"
                  >
                    <h2 className="text-base font-semibold text-slate-900 group-hover:text-blue-700">
                      {product.name}
                    </h2>
                  </button>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {product.shortDescription}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      {product.originalPrice && (
                        <p className="tabular-nums text-xs text-slate-400 line-through">
                          {formatBRL(product.originalPrice)}
                        </p>
                      )}
                      <p className="tabular-nums text-lg font-bold text-slate-900">
                        {formatBRL(product.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-slate-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">{product.rating.toFixed(1)}</span>
                      <span className="text-slate-400">({product.reviewCount})</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={product.stock === 0 && !allowBackorders}
                      onClick={() => onAddProduct(product, 1)}
                      className="h-10 flex-1 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      {product.stock === 0 && !allowBackorders
                        ? 'Sem Estoque'
                        : 'Adicionar ao Carrinho'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openDetail(product)}
                      className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
                    >
                      Ficha Técnica
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal de Detalhes do Produto (Módulo Contíguo de Compra) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <button
              type="button"
              onClick={() => onSelectProduct(null)}
              aria-label="Fechar ficha técnica"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="overflow-hidden bg-slate-100 lg:col-span-6">
                <VisualMedia
                  key={selectedProduct.id}
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  visualKind={selectedProduct.visualKind}
                  aspectClass="aspect-[4/3] w-full lg:aspect-auto lg:h-full"
                />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{selectedProduct.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProduct.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedProduct.sku}</span>
                  </div>

                  <h2 id="pdp-title" className="mt-2 text-2xl font-bold text-slate-900">
                    {selectedProduct.name}
                  </h2>

                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">{selectedProduct.rating.toFixed(1)}</span>
                    </span>
                    <span className="text-slate-400">
                      ({selectedProduct.reviewCount} avaliações verificadas)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-emerald-700">Disponível</span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    {selectedProduct.description}
                  </p>

                  <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-200">
                    {selectedProduct.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-center justify-between gap-4 py-2.5 text-xs"
                      >
                        <dt className="text-slate-500">{spec.label}</dt>
                        <dd className="text-right font-medium text-slate-900">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-6 pt-2">
                  <div className="flex items-baseline justify-between">
                    <div>
                      {selectedProduct.originalPrice && (
                        <p className="tabular-nums text-xs text-slate-400 line-through">
                          {formatBRL(selectedProduct.originalPrice)}
                        </p>
                      )}
                      <p className="tabular-nums text-2xl font-bold text-slate-900">
                        {formatBRL(selectedProduct.price)}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {selectedProduct.isDigital
                        ? 'Entrega digital imediata'
                        : 'Envio segurado com NF-e'}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="flex h-11 items-center rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                        aria-label="Diminuir quantidade"
                        className="h-full px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        -
                      </button>
                      <span className="tabular-nums w-8 text-center text-sm font-semibold text-slate-900">
                        {detailQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => q + 1)}
                        aria-label="Aumentar quantidade"
                        className="h-full px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddProduct(selectedProduct, detailQty);
                        onSelectProduct(null);
                      }}
                      className="h-11 flex-1 rounded-lg bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                    >
                      Adicionar ao Carrinho
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
