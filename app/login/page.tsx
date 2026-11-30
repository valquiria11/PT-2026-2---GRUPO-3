"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Login() {
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [loginFeito, setLoginFeito] = useState(false);
    const [recuperacaoAberta, setRecuperacaoAberta] = useState(false);
    const [emailRecuperacao, setEmailRecuperacao] = useState("");
    const [codigo, setCodigo] = useState("");
    const [codigoLocal, setCodigoLocal] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [etapaCodigo, setEtapaCodigo] = useState(false);
    const [recuperacaoLoading, setRecuperacaoLoading] = useState(false);
    const [recuperacaoMessage, setRecuperacaoMessage] = useState("");
    const router = useRouter();

    async function entrar(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        const form = new FormData(e.currentTarget);
        try {
            const resposta = await fetch("/api/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: form.get("email"), senha: form.get("senha") }),
            });
            if (!resposta.ok) {
                const erro = await resposta.json().catch(() => ({}));
                throw new Error(erro.message || "Não foi possível entrar.");
            }
            setLoginFeito(true);
            await new Promise((resolve) => window.setTimeout(resolve, 1800));
            router.push("/feed");
            router.refresh();
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Não foi possível entrar.");
            setLoading(false);
        }
    }

    async function solicitarCodigo(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setRecuperacaoLoading(true);
        setRecuperacaoMessage("");
        try {
            const resposta = await fetch("/api/password-reset/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: emailRecuperacao }),
            });
            const resultado = await resposta.json().catch(() => ({}));
            if (!resposta.ok) throw new Error(resultado.message || "Não foi possível solicitar o código.");
            setCodigoLocal(resultado.devCode || "");
            setEtapaCodigo(true);
            setRecuperacaoMessage(resultado.message || "Confira seu e-mail para obter o código.");
        } catch (error) {
            setRecuperacaoMessage(error instanceof Error ? error.message : "Não foi possível solicitar o código.");
        } finally {
            setRecuperacaoLoading(false);
        }
    }

    async function redefinirSenha(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setRecuperacaoLoading(true);
        setRecuperacaoMessage("");
        try {
            const resposta = await fetch("/api/password-reset/confirm", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: emailRecuperacao, code: codigo, novaSenha }),
            });
            const resultado = await resposta.json().catch(() => ({}));
            if (!resposta.ok) throw new Error(resultado.message || "Não foi possível redefinir a senha.");
            setRecuperacaoMessage(resultado.message || "Senha redefinida. Você já pode entrar.");
            setCodigoLocal("");
            setCodigo("");
            setNovaSenha("");
        } catch (error) {
            setRecuperacaoMessage(error instanceof Error ? error.message : "Não foi possível redefinir a senha.");
        } finally {
            setRecuperacaoLoading(false);
        }
    }

    return (
        <main className="min-h-[calc(100vh-92px)] flex flex-col lg:flex-row bg-[#f5f5e8]">
            {loginFeito && (
                <div role="status" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                    <div className="rounded-2xl border border-[#C6E700] bg-[#151917] px-8 py-6 text-center text-xl font-semibold text-[#F6F3E4] shadow-lg">
                        Login efetuado com sucesso!
                    </div>
                </div>
            )}
            <div className="bg-[#f5f5e8] text-black w-full lg:w-1/2 flex flex-col items-center justify-between px-6 pt-10 lg:pt-14">
                <Image src="/img_1.png" alt="Logo Stock.io" width={842} height={444} className="w-full max-w-md h-auto" priority />
                <Image
                    src="/img.png"
                    alt="Mascote do Stock.io segurando uma caixa"
                    width={940}
                    height={2048}
                    className="w-auto h-80 sm:h-96 lg:h-[1100px] mt-8 object-contain object-bottom"
                    priority
                />
            </div>

            <div className="w-full lg:w-[40%] lg:mt-14 lg:mr-[6%] bg-[#151917] text-[#f5f5e8] rounded-t-[48px] lg:rounded-t-[100px] px-6 py-12 sm:px-10 lg:px-[75px] lg:pt-[88px]">
                <div className="w-full max-w-xl mx-auto">
                    <h1 className="text-center font-extrabold text-3xl sm:text-4xl lg:text-[44.42px] leading-none uppercase mb-10">Bem-vindo de volta!</h1>

                    <form onSubmit={entrar}>
                        <label className="sr-only" htmlFor="email">Email</label>
                        <input className="rounded-full px-7 py-3 bg-[#f5f5e8] block w-full text-black placeholder:text-zinc-500" id="email" name="email" type="email" placeholder="Email" required />

                        <label className="sr-only" htmlFor="senha">Senha</label>
                        <div className="relative mt-7">
                            <input className="rounded-full pl-7 pr-14 py-3 bg-[#f5f5e8] block w-full text-black placeholder:text-zinc-500" id="senha" name="senha" type={mostrarSenha ? "text" : "password"} placeholder="Senha" required/>
                            <button
                                type="button"
                                onClick={() => setMostrarSenha(!mostrarSenha)}
                                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700"
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" />
                                    <circle cx="12" cy="12" r="3" />
                                    {mostrarSenha && <path d="M3 3l18 18" />}
                                </svg>
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                const emailDigitado = (document.getElementById("email") as HTMLInputElement | null)?.value ?? "";
                                setEmailRecuperacao(emailDigitado);
                                setEtapaCodigo(false);
                                setCodigoLocal("");
                                setRecuperacaoMessage("");
                                setRecuperacaoAberta(true);
                            }}
                            className="mt-5 block w-full cursor-pointer text-center underline hover:text-[#C6E700]"
                        >Esqueceu sua senha?</button>

                        {message && <p role="alert" className="mt-5 text-center text-[#f7a1b8]">{message}</p>}

                        <button className="bg-[#6A38F3] rounded-full cursor-pointer h-[52px] font-semibold text-[25.38px] leading-none mt-8 block w-full disabled:opacity-50" type="submit" disabled={loading}>{loginFeito ? "REDIRECIONANDO..." : loading ? "ENTRANDO..." : "ENTRAR"}</button>
                    </form>

                    <p className="mt-7 text-left text-lg">Não possui uma conta? <Link className="text-[#6A38F3] font-semibold" href="/cadastro">Cadastre-se</Link></p>
                </div>
            </div>

            {recuperacaoAberta && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setRecuperacaoAberta(false);
                }}>
                    <section role="dialog" aria-modal="true" aria-labelledby="recuperacao-titulo" className="w-full max-w-lg rounded-3xl bg-[#151917] p-7 text-[#f5f5e8] shadow-2xl sm:p-10">
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 id="recuperacao-titulo" className="text-2xl font-bold">Recuperar senha</h2>
                                <p className="mt-2 text-sm text-white/75">{etapaCodigo ? "Digite o código e escolha uma nova senha." : "Informe o e-mail usado no seu cadastro."}</p>
                            </div>
                            <button type="button" aria-label="Fechar" onClick={() => setRecuperacaoAberta(false)} className="cursor-pointer text-2xl leading-none hover:text-[#C6E700]">×</button>
                        </div>

                        {!etapaCodigo ? (
                            <form onSubmit={solicitarCodigo} className="space-y-4">
                                <label htmlFor="email-recuperacao" className="sr-only">E-mail da conta</label>
                                <input id="email-recuperacao" type="email" required value={emailRecuperacao} onChange={(event) => setEmailRecuperacao(event.target.value)} placeholder="Seu e-mail" className="w-full rounded-full bg-[#f5f5e8] px-6 py-3 text-black placeholder:text-zinc-500" />
                                <button type="submit" disabled={recuperacaoLoading} className="w-full cursor-pointer rounded-full bg-[#6A38F3] py-3 font-semibold disabled:opacity-50">{recuperacaoLoading ? "ENVIANDO..." : "ENVIAR CÓDIGO"}</button>
                            </form>
                        ) : (
                            <form onSubmit={redefinirSenha} className="space-y-4">
                                <label htmlFor="codigo-recuperacao" className="sr-only">Código de recuperação</label>
                                <input id="codigo-recuperacao" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={codigo} onChange={(event) => setCodigo(event.target.value.replace(/\D/g, ""))} placeholder="Código de 6 dígitos" className="w-full rounded-full bg-[#f5f5e8] px-6 py-3 text-black placeholder:text-zinc-500" />
                                <label htmlFor="nova-senha-recuperacao" className="sr-only">Nova senha</label>
                                <input id="nova-senha-recuperacao" type="password" minLength={8} required value={novaSenha} onChange={(event) => setNovaSenha(event.target.value)} placeholder="Nova senha (mínimo 8 caracteres)" className="w-full rounded-full bg-[#f5f5e8] px-6 py-3 text-black placeholder:text-zinc-500" />
                                <button type="submit" disabled={recuperacaoLoading} className="w-full cursor-pointer rounded-full bg-[#6A38F3] py-3 font-semibold disabled:opacity-50">{recuperacaoLoading ? "SALVANDO..." : "REDEFINIR SENHA"}</button>
                            </form>
                        )}

                        {codigoLocal && <p className="mt-4 rounded-xl border border-[#C6E700]/50 bg-black/30 p-3 text-sm">Código de teste local: <strong className="select-all text-[#C6E700]">{codigoLocal}</strong></p>}
                        {recuperacaoMessage && <p role="status" className="mt-4 text-sm text-[#C6E700]">{recuperacaoMessage}</p>}
                        {etapaCodigo && <button type="button" onClick={() => { setEtapaCodigo(false); setRecuperacaoMessage(""); }} className="mt-5 cursor-pointer text-sm underline">Solicitar outro código</button>}
                    </section>
                </div>
            )}
        </main>
    );
}
