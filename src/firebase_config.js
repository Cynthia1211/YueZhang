import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore/lite';

const firebaseConfig = {
  apiKey: 'AIzaSyDBtsjpZ80cmzlXnx6iwnXgrcEzi0pLC4',
  authDomain: 'yuezhangprofile-52c27.firebaseapp.com',
  projectId: 'yuezhangprofile-52c27',
  storageBucket: 'yuezhangprofile-52c27.firebasestorage.app',
  messagingSenderId: '933438922380',
  appId: '1:933438922380:web:59cf9b922fc7fa4e5a65a9',
  measurementId: 'G-QTNNGDZBCC',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
