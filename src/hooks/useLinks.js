import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { useAuth } from './useAuth';
import {
  getLinksFromFirestore,
  addLinkToFirestore,
  updateLinkInFirestore,
  deleteLinkFromFirestore,
  updateLinksOrderInFirestore
} from '../services/linkService';

export function useLinks() {
  const [links, setLinks] = useState([]);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [linksError, setLinksError] = useState(null);
  const { user } = useAuth();

  // The mutations below need to read the current list (to compute the next
  // order, and to snapshot for rollback) without taking `links` as a
  // dependency. Depending on it would rebuild all four callbacks on every
  // keystroke-sized change and leave stale copies captured in flight.
  const linksRef = useRef(links);
  useEffect(() => { linksRef.current = links; }, [links]);

  useEffect(() => {
    let cancelled = false;

    async function fetchLinks() {
      if (!user) {
        if (!cancelled) {
          setLinks([]);
          setLoadingLinks(false);
          setLinksError(null);
        }
        return;
      }
      try {
        setLoadingLinks(true);
        setLinksError(null);
        const data = await getLinksFromFirestore(user.uid);
        // A sign-out, or a switch to another account, can land while this is
        // in flight; without the guard the old account's links would be shown.
        if (!cancelled) setLinks(data);
      } catch (error) {
        console.error("Failed to load links:", error);
        if (!cancelled) setLinksError(error);
      } finally {
        if (!cancelled) setLoadingLinks(false);
      }
    }

    fetchLinks();
    return () => { cancelled = true; };
  }, [user]);

  const addLink = useCallback(async (platform, url, category) => {
    if (!user) return;
    const current = linksRef.current;
    const newLink = {
      platform: platform.trim(),
      url: url.trim(),
      category: category || 'Other',
      createdAt: Date.now(),
      order: current.length > 0 ? Math.max(...current.map(l => l.order ?? 0)) + 1 : 0
    };

    try {
      const docId = await addLinkToFirestore(user.uid, newLink);
      setLinks((prev) => [...prev, { id: docId, ...newLink }]);
      return docId;
    } catch (error) {
      console.error("Failed to add link:", error);
      toast.error('Failed to add link. Please try again.');
      throw error;
    }
  }, [user]);

  const updateLink = useCallback(async (id, platform, url, category) => {
    if (!user) return;
    const updatedData = {
      platform: platform.trim(),
      url: url.trim(),
      category: category || 'Other'
    };

    const previousLinks = linksRef.current;
    setLinks((prev) =>
      prev.map((link) => (link.id === id ? { ...link, ...updatedData } : link))
    );

    try {
      await updateLinkInFirestore(user.uid, id, updatedData);
    } catch (error) {
      console.error("Failed to update link:", error);
      setLinks(previousLinks);
      toast.error('Failed to update link. Please try again.');
      throw error;
    }
  }, [user]);

  const reorderLinks = useCallback(async (fromIndex, toIndex) => {
    if (!user) return;

    const previousLinks = linksRef.current;
    if (
      fromIndex === toIndex ||
      fromIndex < 0 || toIndex < 0 ||
      fromIndex >= previousLinks.length || toIndex >= previousLinks.length
    ) {
      return;
    }

    const reordered = Array.from(previousLinks);
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);

    const updatedLinks = reordered.map((link, idx) => ({ ...link, order: idx }));
    setLinks(updatedLinks);

    try {
      await updateLinksOrderInFirestore(user.uid, updatedLinks);
    } catch (err) {
      console.error("Failed to reorder links in Firestore:", err);
      setLinks(previousLinks);
      toast.error("Failed to update links order. Please try again.");
    }
  }, [user]);

  const deleteLink = useCallback(async (id) => {
    if (!user) return;

    const previousLinks = linksRef.current;
    setLinks((prev) => prev.filter((link) => link.id !== id));

    try {
      await deleteLinkFromFirestore(user.uid, id);
    } catch (error) {
      console.error("Failed to delete link:", error);
      setLinks(previousLinks);
      toast.error('Failed to delete link. Please try again.');
      throw error;
    }
  }, [user]);

  return { links, loadingLinks, linksError, addLink, updateLink, deleteLink, reorderLinks };
}
