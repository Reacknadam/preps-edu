

// Fix: Use scoped package import to avoid naming collision with the file path.
import { 
  getAuth, 
  onAuthStateChanged, 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from "@firebase/auth";
import { app } from "./config";

const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

// Fix: Add types for email and password
export const signUpWithEmail = (email: string, password: string) => createUserWithEmailAndPassword(auth, email, password);

// Fix: Add types for email and password
export const signInWithEmail = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password);

export const signOutUser = () => signOut(auth);

export const onAuthStateChangedListener = (callback: (user: FirebaseUser | null) => void) => onAuthStateChanged(auth, callback);