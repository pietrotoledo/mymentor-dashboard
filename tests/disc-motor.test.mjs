import { test, expect } from "bun:test";
import { calcularPerfis, validarRespostas } from "../src/lib/disc-motor.ts";

const todas = (mais, menos) => Array.from({ length: 24 }, (_, i) => ({ bloco: i + 1, mais, menos }));

test("tudo Mais=A / Menos=B segue as tabelas do guia", () => {
  // Mais A: S,I,.,C,.,D,.,D,I,D,I,.,D,C,S,I,C,I,C,D,S,I,I,D => D6 I7 S3 C4
  // Menos B: .,C,D,S,C,S,.,.,S,.,S,D,I,.,.,S,S,.,D,.,S,C,.,S => D3 I1 S8 C3
  const { natural, adaptado } = calcularPerfis(todas("A", "B"));
  expect(adaptado).toEqual({ D: 48, I: 82, S: 38, C: 55 });
  expect(natural).toEqual({ D: 67, I: 86, S: 37, C: 75 });
});

test("rejeita Mais igual a Menos e respostas incompletas", () => {
  expect(() => validarRespostas(todas("A", "A"))).toThrow();
  expect(() => validarRespostas(todas("A", "B").slice(1))).toThrow();
});
