import { ApiClient } from '@enterprise/api-client';
export const api = new ApiClient(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1', () => typeof window !== 'undefined' ? localStorage.getItem('accessToken') ?? undefined : undefined);
