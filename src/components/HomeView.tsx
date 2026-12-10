import { ArrowRight, Star } from 'lucide-react';
import { HERO_WORKSTATION_IMAGE } from '../data/catalog';
import { AppSection, Product, ProductCategory } from '../types';
import { formatBRL } from '../utils/formatters';
import { VisualMedia } from './VisualMedia';

interface HomeViewProps {
  products: Product[];
  onNavigate: (section: AppSection) => void;
  onExploreCategory: (category: ProductCategory) => void;
  onAddProduct: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

const CATEGORY_CARDS: {
  title: string;
  subtitle: string;
  target: { type: 'catalog'; category: ProductCategory } | { type: 'section'; section: AppSection };
}[] = [
  {
    title: 'Hardware & Workstations',
    subtitle: 'Notebooks corporativos, torres de alto desempenho e servidores.',
    target: { type: 'catalog', category: 'Hardware' },
  },
  {
    title: 'Softwares & Hospedagem',
    subtitle: 'Licenciamento corporativo, backup imutável e servidores VPS gerenciados.',
    target: { type: 'catalog', category: 'Hospedagem & Cloud' },
  },
  {
    title: 'Assistência & Engenharia',
    subtitle: 'Formatação, manutenção, cabeamento Cat6A, segurança e consultoria em TI.',
    target: { type: 'section', section: 'services' },
  },
  {
    title: 'Locação Corporativa',
    subtitle: 'Notebooks, projetores 4K, roteadores e servidores por diária ou contrato.',
    target: { type: 'section', section: 'rentals' },
  },
];

export function HomeView({
  products,
  onNavigate,
  onExploreCategory,
  onAddProduct,
  onSelectProduct,
}: HomeViewProps) {
  const offerProducts = products
    .filter((p) => p.active && (p.onSale || p.featured))
    .slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      {/* Seção 1: Hero Storefront Split */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-6 lg:py-20 lg:pr-12">
            <p className="text-xs font-medium tracking-wide text-blue-700">
              Infraestrutura Completa de Tecnologia
            </p>
            <h1
              style={{ textWrap: 'balance' }}
              className="mt-3 text-[clamp(2.25rem,3.8vw,3.35rem)] leading-[1.1] font-bold tracking-tight text-slate-900"
            >
              Hardware, serviços técnicos e locação em um só lugar.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              Equipes de engenharia, empresas e profissionais encontram estações de
              trabalho homologadas, licenças de software, hospedagem em nuvem,
              suporte especializado e locação rápida de equipamentos.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Explorar Catálogo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                Agendar Serviço Técnico
              </button>
            </div>
          </div>

          <div className="relative min-h-[280px] bg-slate-100 lg:col-span-6 lg:min-h-[480px]">
            <img
              src={
                HERO_WORKSTATION_IMAGE.startsWith('/src/assets/')
                  ? `${import.meta.env.BASE_URL}${HERO_WORKSTATION_IMAGE.slice(1)}`
                  : HERO_WORKSTATION_IMAGE
              }
              alt="Estação de trabalho corporativa Vértice TI com monitor calibrado e teclado mecânico"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Faixa de Categorias e Pilares */}
        <div className="border-t border-slate-200 bg-[#F8F9FA]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {CATEGORY_CARDS.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => {
                  if (card.target.type === 'catalog') {
                    onExploreCategory(card.target.category);
                  } else {
                    onNavigate(card.target.section);
                  }
                }}
                className="group flex flex-col justify-between px-6 py-6 text-left transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700"
              >
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {card.subtitle}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  Acessar <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Seção 2: Destaques & Produtos em Oferta */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-blue-700">Ofertas Selecionadas</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Destaques e Equipamentos em Oferta
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 whitespace-nowrap hover:text-blue-700"
          >
            Ver catálogo completo <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offerProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="block w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700"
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
                    <span>{product.brand}</span>
                    {product.onSale && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">Em oferta</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="mt-2 block text-left"
                  >
                    <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-700">
                      {product.name}
                    </h3>
                  </button>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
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
                      onClick={() => onAddProduct(product)}
                      className="h-10 flex-1 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                    >
                      Adicionar ao Carrinho
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
                    >
                      Detalhes
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Seção 3: Serviços Especializados & Locação Corporativa */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <VisualMedia
              src="/src/assets/images/service_it_datacenter_1796904154958.jpg"
              alt="Especialista realizando cabeamento estruturado em rack de servidor"
              visualKind="cabling"
              aspectClass="aspect-[16/9]"
            />
            <div className="flex flex-1 flex-col justify-between p-8">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  Assistência Técnica, Redes & Consultoria
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  Serviços de TI sob demanda com SLA definido
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Da formatação e manutenção preventiva ao cabeamento estruturado
                  Cat6A, configuração de firewall e suporte remoto imediato.
                  Acompanhe cada chamado diretamente pelo painel do cliente.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                >
                  Solicitar Serviço Técnico <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <VisualMedia
              src="/src/assets/images/rental_projector_kit_1796904154612.jpg"
              alt="Projetor corporativo 4K e roteador disponíveis para locação"
              visualKind="projector"
              aspectClass="aspect-[16/9]"
            />
            <div className="flex flex-1 flex-col justify-between p-8">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  Diária, Semanal ou Mensal
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  Locação ágil de notebooks, servidores e projetores
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Escale sua operação sem imobilizar capital. Simule o período
                  desejado em tempo real, adicione os equipamentos ao carrinho e
                  receba prontos para uso em treinamentos, eventos ou projetos.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('rentals')}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                >
                  Simular Locação de Equipamentos <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
