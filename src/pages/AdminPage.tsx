import { useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, ArrowLeft, ExternalLink, LayoutDashboard, LogOut, Package, Plus, RefreshCw, Search, ShieldCheck, Tag, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";

type Product={id:string;name:string;slug:string;current_price:number|null;status:string;is_featured:boolean;affiliate_url:string;created_at:string};
export default function AdminPage(){
 const navigate=useNavigate(); const [checking,setChecking]=useState(true); const [allowed,setAllowed]=useState(false); const [email,setEmail]=useState(""); const [products,setProducts]=useState<Product[]>([]); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [query,setQuery]=useState(""); const [showForm,setShowForm]=useState(false);
 const [form,setForm]=useState({name:"",slug:"",affiliate_url:"",current_price:"",status:"draft"});
 async function load(){
  if(!supabase){setError("Configure o Supabase antes de usar o painel.");setChecking(false);return;}
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user){navigate("/entrar");return;}
  setEmail(user.email??"");
  const {data:role,error:roleError}=await supabase.from("user_roles").select("role").eq("user_id",user.id).eq("role","admin").maybeSingle();
  if(roleError||!role){setAllowed(false);setChecking(false);return;}
  setAllowed(true);
  const {data,error:productsError}=await supabase.from("products").select("id,name,slug,current_price,status,is_featured,affiliate_url,created_at").order("created_at",{ascending:false}).limit(100);
  if(productsError)setError(productsError.message); else setProducts((data??[]) as Product[]);
  setChecking(false);
 }
 useEffect(()=>{void load();},[]);
 async function createProduct(e:FormEvent){
  e.preventDefault();if(!supabase)return;setBusy(true);setError("");
  const slug=form.slug.trim()||form.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const {error}=await supabase.from("products").insert({name:form.name,slug,affiliate_url:form.affiliate_url,current_price:form.current_price?Number(form.current_price):null,status:form.status});
  if(error)setError(error.message);else{setShowForm(false);setForm({name:"",slug:"",affiliate_url:"",current_price:"",status:"draft"});await load();}
  setBusy(false);
 }
 async function removeProduct(id:string){if(!supabase||!window.confirm("Excluir este produto?"))return;const {error}=await supabase.from("products").delete().eq("id",id);if(error)setError(error.message);else setProducts(p=>p.filter(x=>x.id!==id));}
 async function toggleStatus(p:Product){if(!supabase)return;const status=p.status==="published"?"draft":"published";const {error}=await supabase.from("products").update({status}).eq("id",p.id);if(error)setError(error.message);else setProducts(rows=>rows.map(x=>x.id===p.id?{...x,status}:x));}
 async function logout(){await supabase?.auth.signOut();navigate("/entrar");}
 if(checking)return <div style={center}>Verificando acesso administrativo...</div>;
 if(!allowed)return <div style={center}><ShieldCheck size={32} color="#d4af37"/><h2>Acesso restrito</h2><p>Esta conta não possui a permissão de administrador.</p><Link to="/" style={{color:"#d4af37"}}>Voltar ao site</Link></div>;
 const filtered=products.filter(p=>p.name.toLowerCase().includes(query.toLowerCase()));
 return <div style={{minHeight:"100vh",background:"#0b0b0d",color:"#f5f5f5",fontFamily:"Manrope,sans-serif",display:"grid",gridTemplateColumns:"240px 1fr"}}>
  <aside style={{background:"#111113",borderRight:"1px solid #303034",padding:22}}>
   <Link to="/" style={{display:"flex",gap:10,alignItems:"center",fontWeight:800,fontSize:12,color:"#f5f5f5"}}><span style={{border:"1px solid #806b2a",padding:9,color:"#d4af37",fontSize:18}}>M.</span> O MELHOR PREÇO</Link>
   <div style={{color:"#777",fontSize:9,letterSpacing:".16em",margin:"42px 0 13px"}}>ADMINISTRAÇÃO</div>
   <div style={navItem}><LayoutDashboard size={16}/> Visão geral</div><div style={{...navItem,color:"#d4af37",background:"#d4af3712"}}><Package size={16}/> Produtos</div><div style={navItem}><Tag size={16}/> Cupons</div><div style={navItem}><Activity size={16}/> Cliques e relatórios</div>
   <div style={{position:"absolute",bottom:22,color:"#888",fontSize:10,display:"grid",gap:15}}><span>{email}</span><button onClick={logout} style={ghost}><LogOut size={14}/> Sair</button><Link to="/" style={{color:"#999",display:"flex",gap:8,alignItems:"center"}}><ArrowLeft size={14}/> Ver loja</Link></div>
  </aside>
  <main style={{padding:"35px clamp(20px,4vw,55px)",minWidth:0}}>
   <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:15,flexWrap:"wrap"}}><div><div style={{color:"#d4af37",fontSize:9,letterSpacing:".18em"}}>PAINEL ADMINISTRATIVO</div><h1 style={{fontSize:32,margin:"9px 0 5px",letterSpacing:"-.05em"}}>Produtos</h1><p style={{color:"#888",fontSize:12,margin:0}}>Gerencie os produtos publicados na plataforma.</p></div><button onClick={()=>setShowForm(!showForm)} style={goldButton}><Plus size={16}/> Novo produto</button></div>
   {error&&<p role="alert" style={{background:"#321d1d",border:"1px solid #693b3b",padding:12,color:"#f2aaaa",fontSize:12,marginTop:22}}>{error}</p>}
   <div style={{display:"flex",gap:12,margin:"30px 0 15px",flexWrap:"wrap"}}><div style={stat}><small>PRODUTOS NO BANCO</small><b>{products.length}</b></div><div style={stat}><small>PUBLICADOS</small><b>{products.filter(p=>p.status==="published").length}</b></div><div style={stat}><small>RASCUNHOS</small><b>{products.filter(p=>p.status==="draft").length}</b></div></div>
   {showForm&&<form onSubmit={createProduct} style={panel}><h2 style={{fontSize:17,marginTop:0}}>Cadastrar produto</h2><div style={formGrid}><label style={fieldLabel}>Nome<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={fieldInput}/></label><label style={fieldLabel}>Slug (opcional)<input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} style={fieldInput}/></label><label style={fieldLabel}>URL de afiliado<input required type="url" value={form.affiliate_url} onChange={e=>setForm({...form,affiliate_url:e.target.value})} style={fieldInput}/></label><label style={fieldLabel}>Preço atual (R$)<input type="number" min="0" step=".01" value={form.current_price} onChange={e=>setForm({...form,current_price:e.target.value})} style={fieldInput}/></label><label style={fieldLabel}>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} style={fieldInput}><option value="draft">Rascunho</option><option value="published">Publicado</option></select></label></div><div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}><button type="button" onClick={()=>setShowForm(false)} style={ghost}>Cancelar</button><button disabled={busy} style={goldButton}>{busy?"Salvando...":"Salvar produto"}</button></div></form>}
   <div style={{...panel,padding:0,overflow:"hidden",marginTop:22}}><div style={{padding:17,display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap",borderBottom:"1px solid #303034"}}><b style={{fontSize:13}}>Catálogo</b><label style={{display:"flex",alignItems:"center",gap:8,border:"1px solid #39393d",padding:"8px 11px",color:"#888"}}><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar produto" style={{background:"transparent",border:0,outline:0,color:"#fff",fontSize:11}}/></label><button onClick={()=>void load()} style={ghost}><RefreshCw size={14}/> Atualizar</button></div>
   <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",minWidth:650,fontSize:11}}><thead><tr>{["Produto","Preço","Status","Ações"].map(x=><th key={x} style={th}>{x}</th>)}</tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td style={td}><b>{p.name}</b><small style={{display:"block",color:"#777",marginTop:4}}>{p.slug}</small></td><td style={td}>{p.current_price==null?"—":p.current_price.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</td><td style={td}><span style={{color:p.status==="published"?"#a6d6a0":"#d8bd6b"}}>{p.status==="published"?"Publicado":"Rascunho"}</span></td><td style={td}><div style={{display:"flex",gap:8}}><button onClick={()=>void toggleStatus(p)} style={ghost}>{p.status==="published"?"Despublicar":"Publicar"}</button><button onClick={()=>void removeProduct(p.id)} style={{...ghost,color:"#e78b8b"}} aria-label="Excluir produto"><Trash2 size={14}/></button>{p.affiliate_url&&<a href={p.affiliate_url} target="_blank" rel="noreferrer" style={{...ghost,display:"inline-flex"}}><ExternalLink size={14}/></a>}</div></td></tr>)}</tbody></table>{filtered.length===0&&<p style={{padding:25,color:"#888",fontSize:12}}>Nenhum produto encontrado.</p>}</div></div>
  </main>
 </div>;
}
const center:CSSProperties={minHeight:"100vh",display:"grid",placeContent:"center",justifyItems:"center",gap:10,background:"#0b0b0d",color:"#eee",fontFamily:"Manrope,sans-serif",textAlign:"center",padding:25};
const navItem:React.CSSProperties={display:"flex",alignItems:"center",gap:10,padding:"12px 10px",fontSize:11,color:"#aaa"};
const panel:React.CSSProperties={background:"#151517",border:"1px solid #303034",padding:20,marginTop:22};
const stat:React.CSSProperties={flex:"1 1 150px",background:"#151517",border:"1px solid #303034",padding:17,display:"grid",gap:10};
const formGrid:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:14};
const fieldLabel:React.CSSProperties={display:"grid",gap:7,color:"#aaa",fontSize:10};
const fieldInput:React.CSSProperties={background:"#0e0e10",border:"1px solid #3b3b40",padding:11,color:"#eee",minWidth:0};
const goldButton:React.CSSProperties={display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,background:"#d4af37",border:"1px solid #e6c65c",color:"#15120a",fontWeight:800,padding:"11px 15px",fontSize:11};
const ghost:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:7,background:"#1c1c1f",border:"1px solid #3a3a3e",color:"#ddd",padding:"8px 10px",fontSize:10};
const th:React.CSSProperties={textAlign:"left",padding:13,color:"#888",borderBottom:"1px solid #333",fontWeight:600};
const td:React.CSSProperties={textAlign:"left",padding:13,borderBottom:"1px solid #27272a",color:"#ddd"};
