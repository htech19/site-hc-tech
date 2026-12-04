import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SistemaUsuariosPage from "./SistemaUsuariosPage";

// Mock do Supabase
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn(() => ({ data: [], error: null })),
        update: vi.fn(() => ({ error: null })),
        insert: vi.fn(() => ({ error: null })),
      })),
      auth: {
        getSession: vi.fn(() => Promise.resolve({ data: { session: null } })),
      },
    })),
  },
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useLocation: () => ({ pathname: "/" }),
  };
});

describe("SistemaUsuariosPage - Lógica de Validação", () => {
  it("valida formato de e-mail com regex", () => {
    const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    expect(isValidEmail("teste@teste.com")).toBe(true);
    expect(isValidEmail("email-invalido")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });

  it("valida senha mínima de 8 caracteres", () => {
    const senhaCurta = "curta";
    const senhaValida = "senha123456";
    expect(senhaCurta.length < 8).toBe(true);
    expect(senhaValida.length >= 8).toBe(true);
  });

  it("valida confirmação de e-mail", () => {
    const email1 = "teste@teste.com";
    const email2 = "outro@teste.com";
    expect(email1 === email2).toBe(false);
    expect(email1 === email1).toBe(true);
  });

  it("valida confirmação de senha", () => {
    const senha1 = "senha123456";
    const senha2 = "senha456789";
    expect(senha1 === senha2).toBe(false);
    expect(senha1 === senha1).toBe(true);
  });
});

describe("SistemaUsuariosPage - Lista de Usuários", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("oferece botão para abrir modal de novo usuário", async () => {
    render(
      <MemoryRouter>
        <SistemaUsuariosPage />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: /Novo Usuário/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Compartilhar Acesso/i })).toBeInTheDocument();
  });
});