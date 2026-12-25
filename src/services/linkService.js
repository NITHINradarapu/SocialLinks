import { getDb, getFirestoreApi } from "../firebase";

export const getLinksFromFirestore = async (uid) => {
  try {
    const [db, { collection, getDocs, query, orderBy }] = await Promise.all([getDb(), getFirestoreApi()]);
    const q = query(collection(db, "users", uid, "links"), orderBy("order", "asc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching links: ", error);
    throw error;
  }
};

export const addLinkToFirestore = async (uid, link) => {
  try {
    const [db, { collection, addDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
    const docRef = await addDoc(collection(db, "users", uid, "links"), link);
    return docRef.id;
  } catch (error) {
    console.error("Error adding link: ", error);
    throw error;
  }
};

export const updateLinkInFirestore = async (uid, linkId, updatedData) => {
  try {
    const [db, { doc, updateDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
    await updateDoc(doc(db, "users", uid, "links", linkId), updatedData);
  } catch (error) {
    console.error("Error updating link: ", error);
    throw error;
  }
};

export const deleteLinkFromFirestore = async (uid, linkId) => {
  try {
    const [db, { doc, deleteDoc }] = await Promise.all([getDb(), getFirestoreApi()]);
    await deleteDoc(doc(db, "users", uid, "links", linkId));
  } catch (error) {
    console.error("Error deleting link: ", error);
    throw error;
  }
};

export const updateLinksOrderInFirestore = async (uid, links) => {
  try {
    const [db, { doc, writeBatch }] = await Promise.all([getDb(), getFirestoreApi()]);
    const batch = writeBatch(db);
    links.forEach((link, index) => {
      batch.update(doc(db, "users", uid, "links", link.id), { order: index });
    });
    await batch.commit();
  } catch (error) {
    console.error("Error updating links order: ", error);
    throw error;
  }
};
