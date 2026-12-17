export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { ...options, headers: { ...(options?.body ? { 'Content-Type': 'application/json' } : {}), ...options?.headers }, cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Something went wrong.');
  return result.data as T;
}
