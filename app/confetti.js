"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// O tamanho do canvas depende da janela, então só renderiza no navegador.
const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function Confetti() {
  const [done, setDone] = useState(false);

  // Remove o canvas de tela cheia ao final para liberar a memória dele.
  if (done) return null;

  return (
    <ReactConfetti
      recycle={false}
      onConfettiComplete={() => setDone(true)}
      style={{ position: "fixed" }}
    />
  );
}
