"use client";

import { useState, useEffect } from "react";
import { TokenGate } from "@/components/TokenGate";
import { OrderForm } from "@/components/OrderForm";
import { getToken, saveToken, removeToken } from "@/lib/token";
import { Toaster } from "sonner";

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = getToken();
    setToken(saved);
    setReady(true);
  }, []);

  function handleTokenSuccess(t: string) {
    saveToken(t);
    setToken(t);
  }

  function handleLogout() {
    removeToken();
    setToken(null);
  }

  if (!ready) return null;

  return (
    <>
      <Toaster position="top-center" richColors />
      {!token ? (
        <TokenGate onSuccess={handleTokenSuccess} />
      ) : (
        <div className="min-h-screen bg-background max-w-lg mx-auto">
          <header className="sticky top-0 z-10 bg-background border-b px-4 py-3 flex items-center justify-between">
            <div>
              <h1 className="text-base font-bold leading-tight">
                Оформление заказа
              </h1>
              <p className="text-xs text-muted-foreground">TableCRM</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-xs font-bold">T</span>
            </div>
          </header>
          <OrderForm token={token} onLogout={handleLogout} />
        </div>
      )}
    </>
  );
}
