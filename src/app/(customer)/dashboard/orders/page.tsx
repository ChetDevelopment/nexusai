"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, ExternalLink } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";
import { formatDate } from "@/lib/utils/dates";
import type { OrderStatus } from "@/types/business";

interface Order {
  id: string;
  total: number;
  subtotal: number;
  tax: number;
  currency: string;
  status: OrderStatus;
  lemonsqueezy_invoice_url: string | null;
  created_at: string;
}

const statusColorMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  paid: "default",
  pending: "secondary",
  failed: "destructive",
  refunded: "outline",
  partially_refunded: "outline",
};

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setOrders((data as Order[]) || []);
      setLoading(false);
    };
    fetchOrders();
  }, [user, supabase]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Order History</h1>
        <p className="text-muted-foreground mt-1">View your past orders and invoices</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-heading text-lg font-semibold mb-2">No orders yet</h3>
            <p className="text-muted-foreground">Your purchase history will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-left">
                    <p className="text-sm font-medium">
                      {formatCurrency(order.total, order.currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                  </div>
                  <Badge variant={statusColorMap[order.status] || "secondary"}>
                    {order.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {order.lemonsqueezy_invoice_url && (
                    <Button variant="ghost" size="sm" asChild>
                      <a href={order.lemonsqueezy_invoice_url} target="_blank" rel="noreferrer">
                        <ExternalLink className="mr-1 h-3 w-3" />
                        Invoice
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
