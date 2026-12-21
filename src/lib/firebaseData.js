import { collection, doc, getDoc, getDocs } from 'firebase/firestore/lite';
import { db } from '../firebase_config';
import { normalizeProjects } from './projectData';

export async function loadProjects() {
  const snapshot = await getDocs(collection(db, 'projects'));
  return normalizeProjects(snapshot.docs.map(document => ({ id: document.id, data: document.data() })));
}

async function loadDocument(collectionName, documentName) {
  const snapshot = await getDoc(doc(db, collectionName, documentName));
  if (!snapshot.exists()) throw new Error(`Missing Firestore document: ${collectionName}/${documentName}`);
  return snapshot.data();
}

export async function loadProfile() {
  return loadDocument('profile', 'profile');
}

export async function loadSections(name) {
  if (name !== 'about' && name !== 'perspective') throw new Error('Unknown page');
  const data = await loadDocument(name, name);
  if (!Array.isArray(data.sections)) throw new Error(`Invalid sections in ${name}/${name}`);
  return data.sections;
}
