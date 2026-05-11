import axios from "axios";
import type {
  Contragent,
  Warehouse,
  Paybox,
  Organization,
  PriceType,
  NomenclatureItem,
  OrderFormData,
} from "./types";

const BASE_URL = "https://app.tablecrm.com/api/v1";

function getClient(token: string) {
  return axios.create({
    baseURL: BASE_URL,
    params: { token },
  });
}

function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.results)) return obj.results as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
  }
  return [];
}

export async function searchContragents(
  token: string,
  phone: string
): Promise<Contragent[]> {
  const client = getClient(token);
  const { data } = await client.get("/contragents/meta/contragents/", {
    params: { phone },
  });
  return extractList<Contragent>(data);
}

export async function getWarehouses(token: string): Promise<Warehouse[]> {
  const client = getClient(token);
  const { data } = await client.get("/warehouses/");
  return extractList<Warehouse>(data);
}

export async function getPayboxes(token: string): Promise<Paybox[]> {
  const client = getClient(token);
  const { data } = await client.get("/payboxes/");
  return extractList<Paybox>(data);
}

export async function getOrganizations(token: string): Promise<Organization[]> {
  const client = getClient(token);
  const { data } = await client.get("/organizations/");
  return extractList<Organization>(data);
}

export async function getPriceTypes(token: string): Promise<PriceType[]> {
  const client = getClient(token);
  const { data } = await client.get("/price_types/");
  return extractList<PriceType>(data);
}

export async function searchNomenclature(
  token: string,
  search?: string
): Promise<NomenclatureItem[]> {
  const client = getClient(token);
  const { data } = await client.get("/nomenclature/", {
    params: search ? { search } : {},
  });
  return extractList<NomenclatureItem>(data);
}

export async function createSale(
  token: string,
  payload: OrderFormData,
  post: boolean = false
): Promise<unknown> {
  const client = getClient(token);
  const body = post ? { ...payload, status: "posted" } : payload;
  const { data } = await client.post("/docs_sales/", body);
  return data;
}

export async function validateToken(token: string): Promise<boolean> {
  try {
    const client = getClient(token);
    await client.get("/warehouses/");
    return true;
  } catch {
    return false;
  }
}
