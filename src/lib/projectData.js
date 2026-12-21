export function normalizeProjects(documents) {
  return documents
    .map(({ id, data }) => ({ ...data, id: data.id || id }))
    .sort((a, b) => b.id.localeCompare(a.id, 'en', { numeric: true }));
}
