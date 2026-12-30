import { Suspense } from "react";
import { connection } from "next/server";
import Confetti from "./confetti";

async function getTotalContents() {
  try {
    const response = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1",
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;
    return Number(response.headers.get("x-pagination-total-rows")) || null;
  } catch {
    return null;
  }
}

async function TotalContents() {
  await connection();
  const total = await getTotalContents();

  return total ? (
    <>
      <strong>{total.toLocaleString("pt-BR")}</strong> conteúdos publicados no
      TabNews
    </>
  ) : (
    "Total de conteúdos indisponível no momento"
  );
}

export default function Home() {
  return (
    <main>
      <Confetti />
      <h1>Quebrado de propósito</h1>
      <p>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </p>
      <p>
        {/* A API pode levar até 5s: o restante da página não espera por ela. */}
        <Suspense fallback="Carregando total de conteúdos…">
          <TotalContents />
        </Suspense>
      </p>
      <a href="https://www.tabnews.com.br">Acessar o TabNews oficial</a>
    </main>
  );
}
