async function request(url, method = 'GET', body) {
  let res;
  try {
    res = await fetch('/api' + url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('אין חיבור לשרת. כדאי לבדוק את האינטרנט ולנסות שוב.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || 'השרת לא זמין כרגע. כדאי לנסות שוב בעוד דקה.');
  return data;
}

export const getTasks = () => request('/tasks');
export const addTask = task => request('/tasks', 'POST', task);
export const setDone = (id, done) => request(`/tasks/${id}`, 'PATCH', { done });
export const removeTask = id => request(`/tasks/${id}`, 'DELETE');
export const resetWeek = () => request('/reset', 'POST');
export const getVersion = () => request('/version');
