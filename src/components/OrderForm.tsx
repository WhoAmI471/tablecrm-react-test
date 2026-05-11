"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClientSearch } from "@/components/ClientSearch";
import { ProductSelector } from "@/components/ProductSelector";
import {
  getWarehouses,
  getPayboxes,
  getOrganizations,
  getPriceTypes,
  createSale,
} from "@/lib/api";
import type {
  Contragent,
  Warehouse,
  Paybox,
  Organization,
  PriceType,
  OrderItem,
} from "@/lib/types";
import {
  Building2,
  Wallet,
  Package,
  Tag,
  ShoppingBag,
  CheckCircle2,
  LogOut,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface OrderFormProps {
  token: string;
  onLogout: () => void;
}

export function OrderForm({ token, onLogout }: OrderFormProps) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [payboxes, setPayboxes] = useState<Paybox[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [priceTypes, setPriceTypes] = useState<PriceType[]>([]);
  const [loading, setLoading] = useState(true);

  const [client, setClient] = useState<Contragent | null>(null);
  const [warehouseId, setWarehouseId] = useState<string>("");
  const [payboxId, setPayboxId] = useState<string>("");
  const [organizationId, setOrganizationId] = useState<string>("");
  const [priceTypeId, setPriceTypeId] = useState<string>("");
  const [items, setItems] = useState<OrderItem[]>([]);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadRefs() {
      setLoading(true);
      try {
        const [wh, pb, org, pt] = await Promise.all([
          getWarehouses(token),
          getPayboxes(token),
          getOrganizations(token),
          getPriceTypes(token),
        ]);
        setWarehouses(wh);
        setPayboxes(pb);
        setOrganizations(org);
        setPriceTypes(pt);

        if (wh.length === 1) setWarehouseId(String(wh[0].id));
        if (pb.length === 1) setPayboxId(String(pb[0].id));
        if (org.length === 1) setOrganizationId(String(org[0].id));
        if (pt.length === 1) setPriceTypeId(String(pt[0].id));
      } catch {
        toast.error("Ошибка загрузки справочников");
      } finally {
        setLoading(false);
      }
    }
    loadRefs();
  }, [token]);

  async function handleSubmit(post: boolean) {
    if (items.length === 0) {
      toast.error("Добавьте хотя бы один товар");
      return;
    }

    const payload = {
      contragent_id: client?.id ?? null,
      warehouse_id: warehouseId ? parseInt(warehouseId) : null,
      paybox_id: payboxId ? parseInt(payboxId) : null,
      organization_id: organizationId ? parseInt(organizationId) : null,
      price_type_id: priceTypeId ? parseInt(priceTypeId) : null,
      items: items.map((i) => ({
        nomenclature_id: i.nomenclature.id,
        quantity: i.quantity,
        price: i.price,
      })),
    };

    setSubmitting(true);
    try {
      await createSale(token, payload, post);
      toast.success(post ? "Продажа создана и проведена" : "Продажа создана");
      setClient(null);
      setItems([]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Ошибка создания продажи";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Загрузка справочников…</p>
      </div>
    );
  }

  return (
    <div className="space-y-0 pb-32">
      <section className="px-4 py-4 space-y-3">
        <SectionHeader icon={<ShoppingBag className="h-4 w-4" />} title="Клиент" />
        <ClientSearch token={token} selected={client} onSelect={setClient} />
      </section>

      <Separator />

      <section className="px-4 py-4 space-y-3">
        <SectionHeader icon={<Wallet className="h-4 w-4" />} title="Счёт" />
        <Select value={payboxId} onValueChange={(v) => setPayboxId(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Выберите счёт" />
          </SelectTrigger>
          <SelectContent>
            {payboxes.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <Separator />

      <section className="px-4 py-4 space-y-3">
        <SectionHeader icon={<Building2 className="h-4 w-4" />} title="Организация" />
        <Select value={organizationId} onValueChange={(v) => setOrganizationId(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Выберите организацию" />
          </SelectTrigger>
          <SelectContent>
            {organizations.map((o) => (
              <SelectItem key={o.id} value={String(o.id)}>
                {o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <Separator />

      <section className="px-4 py-4 space-y-3">
        <SectionHeader icon={<Package className="h-4 w-4" />} title="Склад" />
        <Select value={warehouseId} onValueChange={(v) => setWarehouseId(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Выберите склад" />
          </SelectTrigger>
          <SelectContent>
            {warehouses.map((w) => (
              <SelectItem key={w.id} value={String(w.id)}>
                {w.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <Separator />

      <section className="px-4 py-4 space-y-3">
        <SectionHeader icon={<Tag className="h-4 w-4" />} title="Тип цен" />
        <Select value={priceTypeId} onValueChange={(v) => setPriceTypeId(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Выберите тип цен" />
          </SelectTrigger>
          <SelectContent>
            {priceTypes.map((pt) => (
              <SelectItem key={pt.id} value={String(pt.id)}>
                {pt.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <Separator />

      <section className="px-4 py-4 space-y-3">
        <SectionHeader
          icon={<ShoppingBag className="h-4 w-4" />}
          title="Товары"
        />
        <ProductSelector token={token} items={items} onChange={setItems} />
      </section>

      <div className="fixed bottom-0 left-0 right-0 bg-background border-t px-4 py-3 space-y-2 max-w-lg mx-auto">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="h-12"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Создать
          </Button>
          <Button
            onClick={() => handleSubmit(true)}
            disabled={submitting}
            className="h-12"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <CheckCircle2 className="h-4 w-4 mr-2" />
            )}
            Создать и провести
          </Button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground"
          onClick={onLogout}
        >
          <LogOut className="h-3.5 w-3.5 mr-1.5" />
          Сменить токен
        </Button>
      </div>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground">{icon}</span>
      <Label className="text-sm font-semibold text-foreground">{title}</Label>
    </div>
  );
}
