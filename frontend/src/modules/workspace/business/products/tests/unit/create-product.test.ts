import { configureStore } from "@reduxjs/toolkit";
import { describe, expect, it, vi } from "vitest";

import type { AppDependencies } from "@/app/config/dependencies";
import { api } from "@/app/store/api";
import type { AppStore } from "@/app/store/create-store";
import { rootReducer } from "@/app/store/root-reducer";
import { productsApi } from "../../infra/api/productsApi";
import { ProductFactory } from "../../infra/repo/factory/ProductFactory";
import { productFormSchema } from "../../infra/validators/ProductFormSchema";
import type { Product } from "../../models/products";
import type { GetAllProductsCommand } from "../../usecases/all/GetAllProductsCommand";
import { CreateProductAsync } from "../../usecases/create/CreateProductAsync";
import type { CreateProductResponse } from "../../usecases/create/CreateProductResponse";

const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const existing: Product = {
  id: "0199aaaa-0000-7000-8000-000000000001",
  name: "Sac",
  price: 100,
  currency: "XAF",
  status: "active",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const validForm = () => ({
  ...ProductFactory.toFormValues(),
  name: "  Chaussures ",
  description: " ",
  price: 250,
  currency: "XAF",
});

async function setup(lists: GetAllProductsCommand[] = [{ page: 1, limit: 10 }]) {
  const server = [existing];
  const pending = {} as {
    resolve: (response: CreateProductResponse) => void;
    reject: (error: Error) => void;
  };
  const response = new Promise<CreateProductResponse>((resolve, reject) => {
    Object.assign(pending, { resolve, reject });
  });
  const create = vi.fn(() => response);
  const getAll = vi.fn(async ({ page, limit }: GetAllProductsCommand) => ({
    products: [...server],
    total: server.length,
    page,
    limit,
  }));
  const extraArgument: AppDependencies = {
    workspace: {
      business: {
        products: {
          productReadGateway: { getAll, getById: async () => existing },
          productWriteGateway: {
            create,
            update: async () => ({ status: "OK", message: "", isUpdated: true }),
          },
        },
      },
    },
  };
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument } }).concat(api.middleware),
  }) as unknown as AppStore;
  for (const list of lists) {
    await store.dispatch(productsApi.endpoints.getAllProducts.initiate(list));
  }
  const names = (list: GetAllProductsCommand = lists[0]) =>
    productsApi.endpoints.getAllProducts
      .select(list)(store.getState())
      .data?.products.map(({ name }) => name);
  return { store, server, pending, create, getAll, names };
}

describe("Création d'un produit", () => {
  it("donne un UUID généré par le front au nouveau formulaire", () => {
    const first = ProductFactory.toFormValues();
    expect(first.id).toMatch(UUID_V7);
    expect(ProductFactory.toFormValues().id).not.toBe(first.id);
  });

  it("garde l'id du produit quand le formulaire sert à le modifier", () => {
    expect(ProductFactory.toFormValues(existing)).toEqual({
      id: existing.id, name: "Sac", description: "", price: 100, currency: "XAF",
    });
  });

  it("garde le même id du formulaire jusqu'au produit affiché", () => {
    const form = productFormSchema.parse(validForm());
    const command = ProductFactory.toCreateCommand(form);
    expect(command).toEqual({
      id: form.id, name: "Chaussures", description: undefined, price: 250, currency: "XAF",
    });
    expect(ProductFactory.fromCreateCommand(command)).toMatchObject({
      id: form.id, name: "Chaussures", status: "draft",
    });
  });

  it("refuse un formulaire sans nom, sans prix ou avec une devise invalide", () => {
    const result = productFormSchema.safeParse({ ...validForm(), name: " ", price: 0, currency: "F" });
    expect(result.error?.issues.map(({ path }) => path[0])).toEqual(["name", "price", "currency"]);
  });

  it("affiche le produit avant la réponse du serveur, puis relit la liste", async () => {
    const { store, server, pending, create, getAll, names } = await setup();
    const command = ProductFactory.toCreateCommand(productFormSchema.parse(validForm()));

    const creation = store.dispatch(CreateProductAsync(command));
    expect(names()).toEqual(["Chaussures", "Sac"]);
    expect(create).toHaveBeenCalledWith(command);

    server.unshift({ ...ProductFactory.fromCreateCommand(command), name: "Chaussures (serveur)" });
    pending.resolve({ status: "OK", message: "", isCreated: true });
    await creation;
    await vi.waitFor(() => expect(names()).toEqual(["Chaussures (serveur)", "Sac"]));
    expect(getAll).toHaveBeenCalledTimes(2);
  });

  it("retire le produit affiché si le serveur refuse la création", async () => {
    const { store, pending, names } = await setup();
    const command = ProductFactory.toCreateCommand(productFormSchema.parse(validForm()));

    const creation = store.dispatch(CreateProductAsync(command));
    pending.reject(new Error("Refusé"));

    expect((await creation).payload).toEqual({ message: "Refusé" });
    expect(names()).toEqual(["Sac"]);
  });

  it("n'ajoute le produit qu'aux listes où il a sa place", async () => {
    const page2 = { page: 2, limit: 10 };
    const archived = { page: 1, limit: 10, status: "archived" as const };
    const { store, names } = await setup([{ page: 1, limit: 10 }, page2, archived]);

    void store.dispatch(CreateProductAsync(
      ProductFactory.toCreateCommand(productFormSchema.parse(validForm())),
    ));

    expect(names()).toEqual(["Chaussures", "Sac"]);
    expect(names(page2)).toEqual(["Sac"]);
    expect(names(archived)).toEqual(["Sac"]);
  });
});
