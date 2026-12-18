const store = new Map() // conversationId -> [{ role, content }]

export const getMemory = async (conversationId) => {
  if (!conversationId) return []
  return (store.get(conversationId) ?? []).slice(-20) // last 20 messages
}

export const saveMessage = async (conversationId, role, content) => {
  if (!conversationId) return
  const list = store.get(conversationId) ?? []
  list.push({ role, content })
  store.set(conversationId, list)
}
