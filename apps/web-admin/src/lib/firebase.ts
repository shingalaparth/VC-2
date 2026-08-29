import type { FirebaseApp } from 'firebase/app';
import type { Auth as AuthType } from 'firebase/auth';
import type { Firestore as FirestoreType } from 'firebase/firestore';

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { appConfig } from 'src/provider/app-config/app-config-provider';

// ----------------------------------------------------------------------

const isFirebase = appConfig.auth.method === 'firebase';

export const firebaseApp = isFirebase ? initializeApp(appConfig.firebase) : ({} as FirebaseApp);

export const AUTH = isFirebase ? getAuth(firebaseApp) : ({} as AuthType);

export const FIRESTORE = isFirebase ? getFirestore(firebaseApp) : ({} as FirestoreType);
