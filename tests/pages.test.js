import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test('a home retorna 200 e mostra "Em construção"', async () => {
  const response = await fetch(baseUrl);

  expect(response.status).toBe(200);
  // Verifica o <h1> porque o <title> da página tem o mesmo texto.
  expect(await response.text()).toMatch(/<h1[^>]*>Em construção<\/h1>/);
});

test("um endereço que não existe retorna 404", async () => {
  const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

  expect(response.status).toBe(404);
});
