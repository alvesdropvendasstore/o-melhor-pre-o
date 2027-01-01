import { useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login"|"signup"|"reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    if (!supabase) { setError("A conexão com Supabase ainda não foi configurada. Adicione VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY."); setBusy(false); return; }
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) throw error;
        if (data.session) navigate("/");
        else setMessage("Conta criada. Verifique seu e-mail para confirmar o cadastro.");
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/entrar" });
        if (error) throw error;
        setMessage("Se o endereço estiver cadastrado, você receberá as instruções de recuperação.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate("/");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Não foi possível concluir a operação."); }
    finally { setBusy(false); }
  }

  const title = mode === "signup" ? "Crie sua conta." : mode === "reset" ? "Recupere o acesso." : "Boas escolhas começam aqui.";
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"radial-gradient(ellipse at 80% 20%,#d4af3718,transparent 35%),#0b0b0d",color:"#f5f5f5",fontFamily:"Manrope, sans-serif"}}>
    <section style={{width:"min(460px,100%)",border:"1px solid #333",background:"#151517",padding:"clamp(24px,6vw,44px)",boxShadow:"0 30px 100px #0008"}}>
      <Link to="/" style={{display:"inline-flex",alignItems:"center",gap:8,color:"#aaa",fontSize:12,marginBottom:35}}><ArrowLeft size={15}/> Voltar à loja</Link>
      <div style={{color:"#d4af37",fontSize:10,letterSpacing:".2em",fontWeight:800}}>O MELHOR PREÇO</div>
      <h1 style={{fontSize:30,letterSpacing:"-.05em",lineHeight:1.15,margin:"14px 0 9px"}}>{title}</h1>
      <p style={{fontFamily:"DM Sans",fontSize:13,lineHeight:1.7,color:"#999",marginBottom:27}}>{mode==="signup"?"Salve seus produtos favoritos e acompanhe suas descobertas.":mode==="reset"?"Informe seu e-mail para receber o link de recuperação.":"Entre para acessar seus favoritos e sua conta."}</p>
      <form onSubmit={submit} style={{display:"grid",gap:14}}>
        {mode==="signup" && <label style={label}>Nome<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Como podemos chamar você?" style={input}/></label>}
        <label style={label}>E-mail<div style={field}><Mail size={16}/><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" style={fieldInput}/></div></label>
        {mode!=="reset" && <label style={label}>Senha<div style={field}><LockKeyhole size={16}/><input required minLength={6} type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" style={fieldInput}/><button type="button" onClick={()=>setShowPassword(!showPassword)} style={{background:"none",border:0,color:"#999",display:"grid",placeItems:"center"}}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>}
        {error && <p role="alert" style={notice("#3b2020","#f5a0a0")}>{error}</p>}
        {message && <p role="status" style={notice("#202b20","#a9d6a5")}>{message}</p>}
        <button disabled={busy} style={{height:48,background:"linear-gradient(110deg,#e0bd50,#bd962e)",border:"1px solid #e4c45e",color:"#17130a",fontWeight:800,marginTop:5,opacity:busy ? 0.7 : 1}}>{busy?"Aguarde...":mode==="signup"?"Criar conta":mode==="reset"?"Enviar instruções":"Entrar"}</button>
      </form>
      {mode==="login" && <button type="button" onClick={async()=>{ if(!supabase){setError("Configure o Supabase antes de ativar o Google.");return;} const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin}}); if(error)setError(error.message); }} style={{height:44,background:"#202024",border:"1px solid #3a3a3e",color:"#eee",fontSize:11,fontWeight:700,marginTop:12}}>Continuar com Google</button>}
      {mode==="login" && <button onClick={()=>setMode("reset")} style={linkStyle}>Esqueci minha senha</button>}
      <div style={{borderTop:"1px solid #303034",marginTop:25,paddingTop:20,textAlign:"center",fontFamily:"DM Sans",fontSize:12,color:"#999"}}>
        {mode==="login"?"Ainda não tem conta?": "Já tem uma conta?"} <button onClick={()=>{setMode(mode==="login"?"signup":"login");setError("");setMessage("");}} style={{...linkStyle,margin:0}}>{mode==="login"?"Criar conta":"Fazer login"}</button>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,color:"#777",fontSize:10,marginTop:25}}><ShieldCheck size={14} color="#d4af37"/> Seus dados são protegidos pela autenticação do Supabase.</div>
      {!isSupabaseConfigured && <p style={{color:"#bca66b",fontSize:10,lineHeight:1.5,marginTop:16}}>Modo de configuração: o formulário está pronto, mas precisa das variáveis de ambiente do seu projeto Supabase.</p>}
    </section>
  </main>;
}
const label:CSSProperties={display:"grid",gap:7,fontSize:11,color:"#bbb"};
const input:React.CSSProperties={height:43,padding:"0 12px",background:"#101012",border:"1px solid #38383c",color:"#fff",outline:"none"};
const field:React.CSSProperties={height:45,display:"flex",alignItems:"center",gap:10,padding:"0 12px",background:"#101012",border:"1px solid #38383c",color:"#a1a1aa"};
const fieldInput:React.CSSProperties={flex:1,minWidth:0,background:"transparent",border:0,outline:0,color:"#fff",fontSize:12};
const linkStyle:React.CSSProperties={border:0,background:"none",color:"#d4af37",fontSize:11,cursor:"pointer",marginTop:15};
const notice=(bg:string,color:string):React.CSSProperties=>({padding:11,margin:0,background:bg,color,fontFamily:"DM Sans",fontSize:11,lineHeight:1.5});
