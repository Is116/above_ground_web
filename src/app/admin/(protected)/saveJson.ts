/** Sends a JSON write to an admin API; on failure shows the server's message and returns false. */
export async function saveJson(url: string, method: 'POST' | 'PUT', body: unknown): Promise<boolean> {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (res.ok) return true;
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  window.alert(res.status === 401 ? 'Your session has expired. Please log in again.' : `Couldn't save: ${data?.error ?? `error ${res.status}`}`);
  return false;
}
