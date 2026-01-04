import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc, onSnapshot, collection } from 'firebase/firestore'

let app = null
let db = null

function init() {
  try {
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    }
    if (!config.apiKey || !config.projectId || !config.appId) return false
    app = initializeApp(config)
    db = getFirestore(app)
    return true
  } catch {
    return false
  }
}

export function cloudEnabled() {
  if (db) return true
  return init()
}

export async function saveUser(user) {
  if (!cloudEnabled()) return false
  try {
    await setDoc(doc(db, 'users', user.id), user, { merge: true })
    return true
  } catch {
    return false
  }
}

export function subscribeUsers(callback) {
  if (!cloudEnabled()) return () => {}
  const unsub = onSnapshot(collection(db, 'users'), (snap) => {
    const data = []
    snap.forEach(doc => data.push(doc.data()))
    callback(data)
  })
  return unsub
}
