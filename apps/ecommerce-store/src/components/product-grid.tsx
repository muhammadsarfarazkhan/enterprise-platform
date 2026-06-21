'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card } from '@enterprise/ui';
import { api } from '../lib/api';

export function ProductGrid() {
  const client = useQueryClient();
  const products = useQuery({ queryKey: ['/catalog/products'], queryFn: () => api.get<any[]>('/catalog/products'), retry: false });
  const add = useMutation({ mutationFn: (productId: string) => api.post('/orders/cart', { productId, quantity: 1 }), onSuccess: () => client.invalidateQueries({ queryKey: ['/orders/cart'] }) });
  if (products.error) return <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Connect customer token to view live products.</div>;
  return <section className="grid gap-4 md:grid-cols-3">{(products.data ?? []).map((product) => <Card key={product.id} className="p-5"><h2 className="font-semibold">{product.name}</h2><p className="mt-2 text-sm text-slate-500">{product.description}</p><p className="mt-4 text-2xl font-bold">${String(product.price)}</p><Button className="mt-4" onClick={() => add.mutate(product.id)}>Add to Cart</Button></Card>)}</section>;
}
