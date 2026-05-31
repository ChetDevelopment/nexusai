const LEMONSQUEEZY_API_BASE = "https://api.lemonsqueezy.com/v1";

interface LemonSqueezyHeaders {
  Authorization: string;
  Accept: string;
  "Content-Type": string;
}

function getHeaders(): LemonSqueezyHeaders {
  return {
    Authorization: `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

async function lsRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${LEMONSQUEEZY_API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Lemon Squeezy API error: ${response.status} - ${error}`);
  }

  return response.json();
}

export async function getStore() {
  return lsRequest<{ data: unknown[] }>("/stores");
}

export async function getProducts() {
  return lsRequest<{ data: unknown[] }>("/products");
}

export async function getVariants(productId: number) {
  return lsRequest<{ data: unknown[] }>(`/variants?filter[product_id]=${productId}`);
}

export async function createCheckout(params: {
  productVariantId: number;
  email: string;
  name?: string;
  customData?: Record<string, unknown>;
  redirectUrl?: string;
}) {
  const storeId = process.env.NEXT_PUBLIC_LEMONSQUEEZY_STORE_ID;

  return lsRequest<{ data: { attributes: { url: string } } }>("/checkouts", {
    method: "POST",
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          product_variant_id: params.productVariantId,
          checkout_data: {
            email: params.email,
            name: params.name,
            custom: params.customData,
          },
          product_options: {
            redirect_url: params.redirectUrl,
          },
        },
        relationships: {
          store: {
            data: {
              type: "stores",
              id: storeId,
            },
          },
        },
      },
    }),
  });
}

export async function getOrder(orderId: number) {
  return lsRequest<{ data: unknown }>(`/orders/${orderId}`);
}

export async function getSubscription(subscriptionId: number) {
  return lsRequest<{ data: unknown }>(`/subscriptions/${subscriptionId}`);
}

export async function cancelSubscription(subscriptionId: number) {
  return lsRequest<{ data: unknown }>(`/subscriptions/${subscriptionId}`, {
    method: "DELETE",
  });
}

export async function listOrders(params?: {
  page?: number;
  perPage?: number;
  filter?: Record<string, string>;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page[number]", params.page.toString());
  if (params?.perPage) searchParams.set("page[size]", params.perPage.toString());
  if (params?.filter) {
    Object.entries(params.filter).forEach(([key, value]) => {
      searchParams.set(`filter[${key}]`, value);
    });
  }

  const query = searchParams.toString();
  return lsRequest<{ data: unknown[]; meta: { page: { total: number } } }>(
    `/orders${query ? `?${query}` : ""}`
  );
}
