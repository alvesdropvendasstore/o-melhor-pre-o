import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import {
  Search, Heart, Menu, X, ArrowRight, ArrowUpRight, ChevronRight, ChevronLeft,
  Zap, TicketPercent, ShieldCheck, Sparkles, SlidersHorizontal, Star, Copy,
  Check, Smartphone, Laptop, House, HeartPulse, Shirt, Dumbbell, Gamepad2,
  Wrench, Car, Package, Flame, Clock3, ExternalLink, Instagram, Facebook,
  Youtube, Send, LayoutDashboard, Plus, TrendingUp
} from "lucide-react";

type Product = {
  id: string; name: string; category: string; store: string; price: number;
  oldPrice: number; image: string; badge: string; featured?: boolean; demo: boolean; affiliateUrl?: string; marketplaceId?: string;
};

const demoProducts: Product[] = [
  { id: "1", name: "Fone Bluetooth com cancelamento de ruído", category: "Eletrônicos", store: "Mercado Livre", price: 189.9, oldPrice: 279.9, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85", badge: "Destaque", featured: true, demo: true },
  { id: "2", name: "Smartwatch com monitoramento inteligente", category: "Celulares e acessórios", store: "Shopee", price: 129.9, oldPrice: 199.9, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85", badge: "Oferta do dia", demo: true },
  { id: "3", name: "Luminária minimalista para ambientes", category: "Casa e cozinha", store: "Amazon", price: 94.5, oldPrice: 149.9, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85", badge: "Desconto especial", demo: true },
  { id: "4", name: "Tênis casual para o dia a dia", category: "Moda", store: "AliExpress", price: 159.9, oldPrice: 219.9, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85", badge: "Destaque", demo: true },
  { id: "5", name: "Teclado mecânico compacto RGB", category: "Informática", store: "Mercado Livre", price: 219.9, oldPrice: 329.9, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=85", badge: "Oferta relâmpago", demo: true },
  { id: "6", name: "Garrafa térmica em aço inox", category: "Casa e cozinha", store: "Amazon", price: 59.9, oldPrice: 89.9, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=85", badge: "Mais recente", demo: true },
  { id: "7", name: "Controle sem fio para jogos", category: "Games", store: "Shopee", price: 139.9, oldPrice: 189.9, image: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=700&q=85", badge: "Destaque", demo: true },
  { id: "8", name: "Mochila urbana resistente", category: "Moda", store: "AliExpress", price: 109.9, oldPrice: 159.9, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85", badge: "Preço especial", demo: true }
];

const categories = [
  { name: "Eletrônicos", icon: Smartphone }, { name: "Informática", icon: Laptop },
  { name: "Casa e cozinha", icon: House }, { name: "Beleza", icon: HeartPulse },
  { name: "Moda", icon: Shirt }, { name: "Esportes", icon: Dumbbell },
  { name: "Games", icon: Gamepad2 }, { name: "Ferramentas", icon: Wrench },
  { name: "Automotivo", icon: Car }, { name: "Outros", icon: Package }
];
const coupons = [
  { store: "MERCADO LIVRE", title: "Desconto em produtos selecionados", code: "MELHOR10", detail: "Cupom demonstrativo • condições a confirmar" },
  { store: "SHOPEE", title: "Economize na próxima compra", code: "ACHADOS15", detail: "Cupom demonstrativo • condições a confirmar" },
  { store: "AMAZON", title: "Ofertas especiais da loja", code: "PRECO5", detail: "Cupom demonstrativo • condições a confirmar" }
];
const money = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const discount = (old: number, now: number) => Math.max(0, Math.round((1 - now / old) * 100));

function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem("omp-favorites") || "[]"));
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);
  const [copied, setCopied] = useState("");
  const [activeTab, setActiveTab] = useState("Destaques");
  const [toast, setToast] = useState("");

  useEffect(() => {\n    if (!supabase) return;\n    let active = true;\n    void supabase.from("products").select("id,name,short_description,category_id,marketplace_id,current_price,previous_price,image_url,badge,is_featured,affiliate_url,categories(name),marketplaces(id,name)").eq("status","published").order("is_featured",{ascending:false}).order("created_at",{ascending:false}).then(({data,error}) => {\n      if (!active) return;\n      if (error) { setProducts([]); setToast("Não foi possível carregar as ofertas do banco de dados."); return; }\n      const rows = (data ?? []).map((row:any):Product => ({ id:row.id, name:row.name, category:row.categories?.name ?? "Outros", store:row.marketplaces?.name ?? "Marketplace", price:Number(row.current_price ?? 0), oldPrice:Number(row.previous_price ?? row.current_price ?? 0), image:row.image_url ?? "", badge:row.badge ?? "Oferta", featured:Boolean(row.is_featured), demo:false, affiliateUrl:row.affiliate_url, marketplaceId:row.marketplace_id }));\n      setProducts(rows);\n    });\n    return () => { active = false; };\n  }, []);

  const filtered = useMemo(() => products.filter(p =>
    (category === "Todas" || p.category.toLowerCase() === category.toLowerCase()) &&
    (p.name + " " + p.category + " " + p.store).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .includes(query.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())
  ), [query, category, products]);

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    setFavorites(next); localStorage.setItem("omp-favorites", JSON.stringify(next));
    setToast(next.includes(id) ? "Produto salvo nos favoritos" : "Produto removido dos favoritos");
    window.setTimeout(() => setToast(""), 2200);
  };
  const openOffer = async (product: Product) => {\n    if (!product.affiliateUrl) { setToast("Este item é demonstrativo e ainda não possui link de afiliado."); return; }\n    const destination = product.affiliateUrl;\n    if (supabase && !product.demo) {\n      const record = supabase.from("affiliate_clicks").insert({ product_id: product.id, marketplace_id: product.marketplaceId ?? null, source: "homepage", source_path: window.location.pathname });\n      await Promise.race([record, new Promise(resolve => window.setTimeout(resolve, 500))]);\n    }\n    window.open(destination, "_blank", "noopener,noreferrer");\n  };\n  const copyCoupon = async (code: string) => {
    try { await navigator.clipboard.writeText(code); setCopied(code); setToast("Cupom copiado!"); }
    catch { setToast("Não foi possível copiar automaticamente."); }
    window.setTimeout(() => { setCopied(""); setToast(""); }, 2200);
  };
  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };

  return <div className="app-shell">
    <div className="announcement"><Sparkles size={13}/> Curadoria de ofertas para comprar melhor <span className="announce-dot"/> Novidades todos os dias</div>
    <header className="header">
      <div className="header-inner">
        <a className="brand" href="#" onClick={e => { e.preventDefault(); scrollTo("inicio"); }}>
          <span className="brand-mark">M<span>.</span></span><span className="brand-name">O MELHOR <b>PREÇO</b><small>ESCOLHAS INTELIGENTES</small></span>
        </a>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a className="nav-active" href="#inicio" onClick={() => setMenuOpen(false)}>Início</a>
          <a href="#ofertas" onClick={() => setMenuOpen(false)}>Ofertas</a>
          <a href="#categorias" onClick={() => setMenuOpen(false)}>Categorias</a>
          <a href="#cupons" onClick={() => { setMenuOpen(false); setShowCoupons(true); }}>Cupons</a>
          <a href="#favoritos" onClick={() => { setMenuOpen(false); setQuery(""); setCategory("Todas"); scrollTo("ofertas"); }}>Favoritos <span className="fav-count">{favorites.length}</span></a>
        </nav>
        <div className="header-actions">
          <button className="icon-button account-button" aria-label="Minha conta"><Heart size={18}/></button>
          <button className="login-button" onClick={() => { window.location.href = "/entrar"; }}>Entrar <ArrowUpRight size={15}/></button>
          <button className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        </div>
      </div>
    </header>

    <main id="inicio" className="container">
      <section className="hero">
        <div className="hero-glow"/>
        <div className="hero-copy">
          <div className="eyebrow"><span/> CURADORIA INTELIGENTE DE OFERTAS</div>
          <h1>Comprar bem é<br/>uma <em>escolha.</em></h1>
          <p>As oportunidades que valem a pena, reunidas em um só lugar. Descubra produtos, compare preços e aproveite boas ofertas.</p>
          <div className="hero-actions">
            <button className="button-gold" onClick={() => scrollTo("ofertas")}>Explorar ofertas <ArrowRight size={17}/></button>
            <button className="button-ghost" onClick={() => scrollTo("cupons")}>Ver cupons <TicketPercent size={17}/></button>
          </div>
          <div className="hero-trust"><span><ShieldCheck size={16}/> Compra no marketplace</span><i/><span><Zap size={15}/> Ofertas selecionadas</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
          <div className="hero-product-frame"><img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=90" alt="Fone de ouvido premium em destaque"/>
            <div className="hero-product-caption"><span>SELEÇÃO DA SEMANA</span><b>Design. Tecnologia. Valor.</b></div>
          </div>
          <div className="floating-tag"><span className="tag-icon"><TrendingUp size={17}/></span><span><small>BOAS ESCOLHAS</small><b>Começam aqui</b></span></div>
          <div className="hero-index">01 <span>/</span> 03</div>
        </div>
        <div className="hero-bottom"><span>DESCUBRA • COMPARE • ECONOMIZE</span><span>01 — OFERTAS EM DESTAQUE</span></div>
      </section>

      <section className="trust-strip">
        <div><ShieldCheck/><span><b>Compra segura</b><small>Direto nas lojas parceiras</small></span></div>
        <div><Sparkles/><span><b>Seleção especial</b><small>Achados que merecem atenção</small></span></div>
        <div><TicketPercent/><span><b>Cupons e ofertas</b><small>Oportunidades em um só lugar</small></span></div>
        <div><Clock3/><span><b>Atualizações</b><small>Novas descobertas com frequência</small></span></div>
      </section>

      <section id="categorias" className="section-block category-section">
        <div className="section-heading"><div><div className="eyebrow">EXPLORE POR INTERESSE</div><h2>Encontre sua próxima <em>descoberta.</em></h2></div><span className="section-aside">CATEGORIAS <b>01 / 10</b></span></div>
        <div className="category-grid">
          {categories.map(({name, icon: Icon}, i) => <button key={name} className={category === name ? "category-tile selected" : "category-tile"} onClick={() => { setCategory(category === name ? "Todas" : name); scrollTo("ofertas"); }}>
            <span className="category-icon"><Icon size={20}/></span><span>{name}</span><ChevronRight size={15} className="cat-arrow"/>
          </button>)}
        </div>
      </section>

      <section id="ofertas" className="section-block offers-section">
        <div className="section-heading"><div><div className="eyebrow">ESCOLHAS QUE SE DESTACAM</div><h2>Ofertas em <em>destaque.</em></h2><p>Uma seleção demonstrativa para apresentar a experiência da plataforma.</p></div><button className="text-link" onClick={() => { setCategory("Todas"); setQuery(""); }}>Ver todas as ofertas <ArrowRight size={16}/></button></div>
        <div className="offers-toolbar">
          <div className="tabs"><button className={activeTab === "Destaques" ? "tab active" : "tab"} onClick={() => setActiveTab("Destaques")}>Destaques</button><button className={activeTab === "Recentes" ? "tab active" : "tab"} onClick={() => setActiveTab("Recentes")}>Mais recentes</button><button className={activeTab === "Favoritos" ? "tab active" : "tab"} onClick={() => setActiveTab("Favoritos")}>Favoritos ({favorites.length})</button></div>
          <label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar produtos, lojas..."/><span>⌘ K</span></label>
        </div>
        {category !== "Todas" && <div className="filter-chip">Categoria: {category}<button onClick={() => setCategory("Todas")}><X size={13}/></button></div>}
        <div className="product-grid">
          {(activeTab === "Favoritos" ? filtered.filter(p => favorites.includes(p.id)) : activeTab === "Recentes" ? [...filtered].reverse() : filtered).map((p, i) => <motion.article className="product-card" key={p.id} initial={{opacity:0,y:15}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.045,duration:.35}}>
            <div className="product-image"><img src={p.image} alt={p.name} loading="lazy" onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80"; }}/><span className="product-badge">{p.badge}</span><button className={favorites.includes(p.id) ? "favorite-button is-favorite" : "favorite-button"} aria-label="Salvar nos favoritos" onClick={() => toggleFavorite(p.id)}><Heart size={17} fill={favorites.includes(p.id) ? "currentColor" : "none"}/></button><span className="discount-pill">{discount(p.oldPrice,p.price)}% OFF</span></div>
            <div className="product-info"><div className="product-meta"><span>{p.category}</span><span className="store-dot"/> <span>{p.store}</span></div><h3>{p.name}</h3><div className="price-line"><del>{money(p.oldPrice)}</del><span className="price">{money(p.price)}</span></div><button className="buy-button" onClick={() => void openOffer(p)}>Ver oferta <ArrowUpRight size={16}/></button><div className="demo-label">{p.demo ? "DADO DEMONSTRATIVO" : "OFERTA PUBLICADA"}</div></div>
          </motion.article>)}
        </div>
        {filtered.length === 0 && <div className="empty-state"><Search size={26}/><b>Nenhum produto encontrado</b><span>Tente outro termo ou escolha uma categoria diferente.</span></div>}
      </section>

      <section className="coupon-feature" id="cupons">
        <div className="coupon-intro"><div className="eyebrow">UM EXTRA NA SUA COMPRA</div><h2>Um bom cupom<br/>faz a diferença.</h2><p>Confira códigos promocionais. Verifique as condições no marketplace antes de finalizar sua compra.</p><button className="button-gold" onClick={() => setShowCoupons(!showCoupons)}>{showCoupons ? "Ocultar cupons" : "Explorar cupons"} <ArrowRight size={16}/></button></div>
        <div className="coupon-list">{coupons.map(c => <div className="coupon-card" key={c.code}><div className="coupon-store">{c.store}<span>DEMONSTRAÇÃO</span></div><b>{c.title}</b><small>{c.detail}</small><div className="coupon-code"><strong>{c.code}</strong><button onClick={() => copyCoupon(c.code)}>{copied === c.code ? <Check size={15}/> : <Copy size={15}/>} {copied === c.code ? "Copiado" : "Copiar"}</button></div></div>)}</div>
      </section>

      <section className="marketplaces section-block"><div className="section-heading"><div><div className="eyebrow">LOJAS PARCEIRAS</div><h2>Suas lojas de <em>confiança.</em></h2></div></div><div className="marketplace-row">{["mercado livre","shopee","amazon","AliExpress"].map((s,i)=><div className="marketplace" key={s}><span className={"market-logo market-"+i}>{s === "mercado livre" ? "M" : s === "shopee" ? "S" : s === "amazon" ? "a" : "Ali"}</span><b>{s}</b><ArrowUpRight size={14}/></div>)}</div></section>

      <section className="newsletter"><div className="newsletter-icon"><Send size={21}/></div><div><div className="eyebrow">BOAS OPORTUNIDADES NO RADAR</div><h2>As próximas descobertas começam aqui.</h2><p>Uma lista de novidades e ofertas selecionadas — em breve.</p></div><button className="button-ghost" onClick={() => setToast("Cadastro de novidades será ativado na integração com o banco de dados.")}>Quero receber novidades <ArrowRight size={16}/></button></section>
    </main>

    <footer className="footer"><div className="footer-main container"><div className="footer-brand"><a className="brand" href="#inicio"><span className="brand-mark">M<span>.</span></span><span className="brand-name">O MELHOR <b>PREÇO</b><small>ESCOLHAS INTELIGENTES</small></span></a><p>Uma curadoria de ofertas e boas descobertas para ajudar você a comprar melhor.</p><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram/></a><a href="#facebook" aria-label="Facebook"><Facebook/></a><a href="#youtube" aria-label="YouTube"><Youtube/></a></div></div><div className="footer-links"><b>Explorar</b><a href="#ofertas">Ofertas</a><a href="#categorias">Categorias</a><a href="#cupons">Cupons</a></div><div className="footer-links"><b>Informações</b><a href="#sobre">Sobre o projeto</a><a href="#privacidade">Privacidade</a><a href="#termos">Termos de uso</a></div><div className="footer-note"><b>Transparência</b><p>Podemos receber comissão por compras realizadas por meio de links de afiliados, sem custo adicional para você. Preços e disponibilidade são definidos pelos marketplaces e podem mudar.</p></div></div><div className="footer-bottom container"><span>© {new Date().getFullYear()} O Melhor Preço. Todos os direitos reservados.</span><span>FEITO PARA ESCOLHER MELHOR <span className="gold">✦</span></span></div></footer>
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
    {showCoupons && <div className="coupon-modal-backdrop" onClick={() => setShowCoupons(false)}><div className="coupon-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowCoupons(false)}><X/></button><div className="eyebrow">CÓDIGOS DE DEMONSTRAÇÃO</div><h2>Cupons e vantagens</h2><p>Os códigos abaixo são ilustrativos e não foram validados nos marketplaces.</p>{coupons.map(c=><div className="modal-coupon" key={c.code}><span><b>{c.store}</b><small>{c.title}</small></span><button onClick={() => copyCoupon(c.code)}>{copied===c.code ? "Copiado" : c.code} <Copy size={14}/></button></div>)}</div></div>}
  </div>;
}
export default App;