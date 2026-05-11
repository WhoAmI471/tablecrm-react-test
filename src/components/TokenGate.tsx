"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { validateToken } from "@/lib/api";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface TokenGateProps {
  onSuccess: (token: string) => void;
}

export function TokenGate({ onSuccess }: TokenGateProps) {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = token.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const valid = await validateToken(trimmed);
      if (valid) {
        onSuccess(trimmed);
      } else {
        toast.error("Неверный токен или нет доступа");
      }
    } catch {
      toast.error("Ошибка подключения к серверу");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-3 h-14 w-14 rounded-2xl bg-primary flex items-center justify-center">
            <KeyRound className="h-7 w-7 text-primary-foreground" />
          </div>
          <CardTitle className="text-xl">Вход в кассу</CardTitle>
          <CardDescription>
            Введите токен авторизации для доступа к оформлению заказов
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token">Токен</Label>
              <Input
                id="token"
                type="text"
                placeholder="Вставьте токен..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="font-mono text-sm"
              />
            </div>
            <Button
              type="submit"
              className="w-full h-11"
              disabled={!token.trim() || loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Проверка…
                </>
              ) : (
                "Войти"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
