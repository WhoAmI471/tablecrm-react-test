export interface Contragent {
  id: number;
  name: string;
  phone?: string;
  email?: string;
}

export interface Warehouse {
  id: number;
  name: string;
}

export interface Paybox {
  id: number;
  name: string;
}

export interface Organization {
  id: number;
  name: string;
}

export interface PriceType {
  id: number;
  name: string;
}

export interface NomenclatureItem {
  id: number;
  name: string;
  price?: number;
  unit?: string;
}

export interface OrderItem {
  nomenclature: NomenclatureItem;
  quantity: number;
  price: number;
}

export interface OrderFormData {
  contragent_id: number | null;
  warehouse_id: number | null;
  paybox_id: number | null;
  organization_id: number | null;
  price_type_id: number | null;
  items: Array<{
    nomenclature_id: number;
    quantity: number;
    price: number;
  }>;
}

export interface ApiListResponse<T> {
  data: T[];
  total?: number;
  page?: number;
}
