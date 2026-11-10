import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { ensureUserProfile, type Pet, type UserProfile } from '../lib/userData';

export function useUserData() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let profileUnsubscribe: (() => void) | undefined;
    let petsUnsubscribe: (() => void) | undefined;
    let currentUid: string | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      profileUnsubscribe?.();
      petsUnsubscribe?.();
      profileUnsubscribe = undefined;
      petsUnsubscribe = undefined;
      currentUid = nextUser?.uid ?? null;
      setUser(nextUser);
      setProfile(null);
      setPets([]);
      setError('');
      setLoading(Boolean(nextUser));

      if (!nextUser) {
        setLoading(false);
        return;
      }

      void ensureUserProfile(nextUser).then(() => {
        if (currentUid !== nextUser.uid) return;
        profileUnsubscribe = onSnapshot(doc(db, 'users', nextUser.uid), (snapshot) => {
          setProfile(snapshot.exists() ? snapshot.data() as UserProfile : null);
          setLoading(false);
        }, () => {
          setError('Could not load your player profile. Check your connection and Firestore access.');
          setLoading(false);
        });
        petsUnsubscribe = onSnapshot(collection(db, 'users', nextUser.uid, 'pets'), (snapshot) => {
          setPets(snapshot.docs.map((petDoc) => ({ id: petDoc.id as Pet['id'], ...petDoc.data() } as Pet)));
        }, () => setError('Could not load your pets. Check your connection and Firestore access.'));
      }).catch(() => {
        setError('Could not load your player data. Check your connection and Firestore access.');
        setLoading(false);
      });
    });

    return () => {
      unsubscribeAuth();
      currentUid = null;
      profileUnsubscribe?.();
      petsUnsubscribe?.();
    };
  }, []);

  return { user, profile, pets, loading, error };
}
