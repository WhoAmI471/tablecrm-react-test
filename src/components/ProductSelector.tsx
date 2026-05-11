"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { searchNomenclature } from "@/lib/api";
import type { NomenclatureItem, OrderItem } from "@/lib/types";
import { Search, Plus, Minus, Trash2, ShoppingCart } from "lucide-react";

interface ProductSelectorProps {
  token: string;
  items: OrderItem[];
  onChange: (items: OrderItem[]) => void;
}

export function ProductSelector({ token, items, onChange }: ProductSelectorProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NomenclatureItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(
    async (q: string) => {
      setLoading(true);
      try {
        const data = await searchNomenclature(token, q || undefined);
        setResults(data);
        setShowResults(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, doSearch]);

  useEffect(() => {
    doSearch("");
  }, [doSearch]);

  function addItem(nom: NomenclatureItem) {
    const existing = items.find((i) => i.nomenclature.id === nom.id);
    if (existing) {
      onChange(
        items.map((i) =>
          i.nomenclature.id === nom.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      );
    } else {
      onChange([...items, { nomenclature: nom, quantity: 1, price: nom.price ?? 0 }]);
    }
    setShowResults(false);
    setQuery("");
  }

  function updateQuantity(id: number, delta: number) {
    onChange(
      items
        .map((i) =>
          i.nomenclature.id === id ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function updatePrice(id: number, price: string) {
    const val = parseFloat(price);
    if (isNaN(val)) return;
    onChange(items.map((i) => (i.nomenclature.id === id ? { ...i, price: val } : i)));
  }

  function removeItem(id: number) {
    onChange(items.filter((i) => i.nomenclature.id !== id));
  }

  const total = items.reduce((sum, i) => sum + i.quantity * i.price, 0);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Поиск товара..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowResults(true)}
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            …
          </span>
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="border rounded-lg bg-card shadow-sm">
          <ScrollArea className="max-h-52">
            {results.map((nom, idx) => (
              <div key={nom.id}>
                {idx > 0 && <Separator />}
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-accent transition-colors"
                  onClick={() => addItem(nom)}
                >
                  <div>
                    <p className="text-sm font-medium">{nom.name}</p>
                    {nom.unit && (
                      <p className="text-xs text-muted-foreground">{nom.unit}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {nom.price != null && (
                      <span className="text-sm font-semibold">
                        {nom.price.toLocaleString("ru-RU")} ₽
                      </span>
                    )}
                    <Plus className="h-4 w-4 text-primary" />
                  </div>
                </button>
              </div>
            ))}
          </ScrollArea>
          <Separator />
          <button
            type="button"
            className="w-full py-2 text-xs text-muted-foreground hover:bg-accent transition-colors"
            onClick={() => setShowResults(false)}
          >
            Закрыть
          </button>
        </div>
      )}

      {items.length > 0 && (
        <div className="border rounded-lg bg-card overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 bg-muted/50">
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              Выбранные товары
            </span>
            <Badge variant="secondary" className="ml-auto">
              {items.length}
            </Badge>
          </div>
          <Separator />
          <div className="divide-y">
            {items.map((item) => (
              <div key={item.nomenclature.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="text-sm font-medium leading-tight flex-1">
                    {item.nomenclature.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.nomenclature.id)}
                    className="text-destructive hover:text-destructive/80 transition-colors shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border rounded-md">
                    <button
                      type="button"
                      className="px-2 py-1 hover:bg-accent transition-colors"
                      onClick={() => updateQuantity(item.nomenclature.id, -1)}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 text-sm font-medium min-w-[2rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="px-2 py-1 hover:bg-accent transition-colors"
                      onClick={() => updateQuantity(item.nomenclature.id, 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="text-xs text-muted-foreground">×</span>
                  <div className="relative flex-1">
                    <Input
                      type="number"
                      className="h-8 text-sm pr-6"
                      value={item.price}
                      onChange={(e) =>
                        updatePrice(item.nomenclature.id, e.target.value)
                      }
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      ₽
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-right min-w-[5rem]">
                    {(item.quantity * item.price).toLocaleString("ru-RU")} ₽
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Separator />
          <div className="flex items-center justify-between px-4 py-3 bg-muted/30">
            <span className="text-sm font-medium">Итого</span>
            <span className="text-base font-bold">
              {total.toLocaleString("ru-RU")} ₽
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
