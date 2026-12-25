import { getDb, getFirestoreApi } from "../firebase";

export const getProfileFromFirestore = async (uid) => {
  try {
    const [db, { doc, getDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
    const docSnap = await getDoc(doc(db, "users", uid));
    if (docSnap.exists()) {
      return docSnap.data().profile;
    }
    return null;
  } catch (error) {
    console.error("Error fetching profile: ", error);
    throw error;
  }
};

export const updateProfileInFirestore = async (uid, profileData) => {
  try {
    const [db, { doc, setDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
    await setDoc(doc(db, "users", uid), { profile: profileData }, { merge: true });
  } catch (error) {
    console.error("Error updating profile: ", error);
    throw error;
  }
};

export const RESERVED_USERNAMES = ['login', 'add', 'p', 'admin', 'dashboard', 'settings', 'profile', 'api', 'help', 'static', 'assets', 'about'];

export const checkUsernameAvailability = async (username) => {
  if (!username || username.length < 3) return false;
  const usernameLower = username.toLowerCase();
  if (RESERVED_USERNAMES.includes(usernameLower)) return false;

  const [db, { doc, getDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
  const docSnap = await getDoc(doc(db, "usernames", usernameLower));
  return !docSnap.exists();
};

export const claimUsername = async (uid, username, oldUsername = null) => {
  const [db, { doc, writeBatch }] = await Promise.all([getDb(), getFirestoreApi()]);
  const batch = writeBatch(db);

  if (!username) {
    // Clearing the username. The mapping and the profile field go in one
    // batch: the rules check the mapping with getAfter(), so a split write
    // would be rejected.
    if (oldUsername) {
      batch.delete(doc(db, "usernames", oldUsername.toLowerCase()));
    }
    batch.set(doc(db, "users", uid), { profile: { username: null } }, { merge: true });
    await batch.commit();
    return;
  }

  const usernameLower = username.toLowerCase();

  // 1. Claim the mapping
  batch.set(doc(db, "usernames", usernameLower), { uid });

  // 2. Release the old one, if it was a different name
  if (oldUsername && oldUsername.toLowerCase() !== usernameLower) {
    batch.delete(doc(db, "usernames", oldUsername.toLowerCase()));
  }

  // 3. Point the profile at it
  batch.set(doc(db, "users", uid), { profile: { username: usernameLower } }, { merge: true });

  await batch.commit();
};

export const getUidByUsername = async (username) => {
  if (!username) return null;
  const [db, { doc, getDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
  const docSnap = await getDoc(doc(db, "usernames", username.toLowerCase()));
  if (docSnap.exists()) {
    return docSnap.data().uid;
  }
  return null;
};
