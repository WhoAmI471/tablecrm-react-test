"use client";

import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { searchContragents } from "@/lib/api";
import type { Contragent } from "@/lib/types";
import { Phone, User, X } from "lucide-react";

interface ClientSearchProps {
  token: string;
  selected: Contragent | null;
  onSelect: (c: Contragent | null) => void;
}

export function ClientSearch({ token, selected, onSelect }: ClientSearchProps) {
  const [phone, setPhone] = useState("");
  const [results, setResults] = useState<Contragent[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handlePhoneChange(value: string) {
    setPhone(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.length < 3) {
      setResults([]);
      setShowResults(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchContragents(token, value);
        setResults(data);
        setShowResults(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 500);
  }

  function selectClient(c: Contragent) {
    onSelect(c);
    setShowResults(false);
    setPhone(c.phone ?? "");
  }

  if (selected) {
    return (
      <div className="border rounded-lg px-4 py-3 bg-primary/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold">{selected.name}</p>
            {selected.phone && (
              <p className="text-xs text-muted-foreground">{selected.phone}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onSelect(null);
            setPhone("");
          }}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="+7 (___) ___-__-__"
          value={phone}
          onChange={(e) => handlePhoneChange(e.target.value)}
          type="tel"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            …
          </span>
        )}
      </div>

      {showResults && (
        <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              Клиент не найден
            </p>
          ) : (
            <div className="divide-y">
              {results.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-accent transition-colors"
                  onClick={() => selectClient(c)}
                >
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    {c.phone && (
                      <p className="text-xs text-muted-foreground">{c.phone}</p>
                    )}
                  </div>
                  <Badge variant="outline" className="ml-auto text-xs">
                    Выбрать
                  </Badge>
                </button>
              ))}
            </div>
          )}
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
    </div>
  );
}
