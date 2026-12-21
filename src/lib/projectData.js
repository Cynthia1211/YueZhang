export function normalizeProjects(documents) {
  const records = documents.map(({ id, data }) => ({ ...data, id: data.id || id }));
  const byId = new Map(records.map(project => [project.id, project]));
  const claimed = new Set();
  const collections = [];

  for (const collection of records.filter(project => project.type === 'collection')) {
    const ids = collection.projectIds;
    if (!Array.isArray(ids) || ids.length === 0 || new Set(ids).size !== ids.length) continue;
    const children = ids.map(id => byId.get(id));
    if (children.some(child => !child || child.type === 'collection' || claimed.has(child.id))) continue;
    children.forEach(child => claimed.add(child.id));
    collections.push({
      ...collection,
      subprojects: children,
      img_2: children.flatMap(child => (Array.isArray(child.img_2) ? child.img_2 : [child.img_2]).filter(image => typeof image === 'string' && image.trim())),
    });
  }

  return [...records.filter(project => project.type !== 'collection' && !claimed.has(project.id)), ...collections]
    .sort((a, b) => (b.sortId || b.id).localeCompare(a.sortId || a.id, 'en', { numeric: true }));
}
