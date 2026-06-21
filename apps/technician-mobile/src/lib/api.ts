import { ApiClient } from '@enterprise/api-client';
let token: string | undefined;
export const setToken = (value?: string) => { token = value; };
export const api = new ApiClient(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1', () => token);
