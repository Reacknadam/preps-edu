import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  getFirestore,
  serverTimestamp,
  arrayUnion,
  increment
} from "@firebase/firestore";
import { type User as FirebaseUser } from "@firebase/auth";
import { User, PaymentRecord, CertificateRequest } from "../types";
import { app } from "./config";

export const db = getFirestore(app);

export const createUserProfile = async (firebaseUser: FirebaseUser) => {
  const userRef = doc(db, "users", firebaseUser.uid);
  const { displayName, email, photoURL } = firebaseUser;
  const newUser: User = {
    uid: firebaseUser.uid,
    displayName: displayName || 'New User',
    email,
    photoURL,
    isPremium: false,
    lives: 5,
    streak: 0,
    xp: 0,
    progress: [],
    lastLessonCompletedAt: null,
  };
  try {
    await setDoc(userRef, newUser);
  } catch (error) {
    console.error("Error creating user profile:", error);
  }
};

export const getUserData = async (uid: string): Promise<User | null> => {
  const userRef = doc(db, "users", uid);
  try {
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return userSnap.data() as User;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user data:", error);
    return null;
  }
};

export const updateUserData = async (uid: string, data: Partial<User>) => {
    const userRef = doc(db, "users", uid);
    try {
        await updateDoc(userRef, data);
    } catch (error) {
        console.error("Error updating user data:", error);
    }
}

export const updateUserSubscription = async (uid: string) => {
    const userRef = doc(db, "users", uid);
    try {
        await updateDoc(userRef, { isPremium: true, lives: 5 }); // Refill lives on subscription
    } catch (error) {
        console.error("Error updating user subscription:", error);
    }
}

export const updateUserProgress = async (uid: string, lessonId: string, xpGained: number, livesLeft: number) => {
    const userRef = doc(db, "users", uid);
    const userData = await getUserData(uid);
    if (!userData) return;

    // Calculate streak
    const today = new Date();
    const lastDate = userData.lastLessonCompletedAt ? new Date(userData.lastLessonCompletedAt.seconds * 1000) : null;
    today.setHours(0,0,0,0);
    if(lastDate) lastDate.setHours(0,0,0,0);

    let newStreak = userData.streak;
    if (!lastDate || today.getTime() - lastDate.getTime() > 24 * 60 * 60 * 1000) {
        newStreak = 1; // Reset or start streak
    } else if (today.getTime() - lastDate.getTime() > 0) {
        newStreak += 1; // Increment streak if lesson was on a previous day
    }

    try {
        await updateDoc(userRef, {
            progress: arrayUnion(lessonId),
            xp: increment(xpGained),
            lives: livesLeft,
            streak: newStreak,
            lastLessonCompletedAt: serverTimestamp()
        });
    } catch (error) {
        console.error("Error updating user progress:", error);
    }
};

export const logPayment = async (uid: string, depositId: string, details: { type: 'subscription' | 'certification'; amount: number; currency: string; }) => {
    const paymentRef = doc(db, "payments", depositId);
    const paymentRecord: PaymentRecord = {
        paymentId: depositId,
        userId: uid,
        type: details.type,
        amount: details.amount,
        currency: details.currency,
        status: 'SUCCESSFUL',
        createdAt: serverTimestamp(),
    };
    try {
        await setDoc(paymentRef, paymentRecord);
    } catch (error) {
        console.error("Error logging payment:", error);
    }
};

export const createCertificateRequest = async (uid: string, userName: string) => {
    const requestId = crypto.randomUUID();
    const requestRef = doc(db, "certificate_requests", requestId);
    const certificateRequest: CertificateRequest = {
        requestId,
        userId: uid,
        userName,
        status: 'pending',
        createdAt: serverTimestamp(),
    };
    try {
        await setDoc(requestRef, certificateRequest);
    } catch (error) {
        console.error("Error creating certificate request:", error);
    }
};


export const getLeaderboardData = async (): Promise<User[]> => {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('xp', 'desc'), limit(20));
    try {
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => doc.data() as User);
    } catch (error) {
        console.error("Error fetching leaderboard data:", error);
        return [];
    }
}