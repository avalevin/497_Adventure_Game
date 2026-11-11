import { collection, doc, getDoc, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../../firebase';

export type DiscoveryType = 'picture' | 'drawing' | 'recording';
export type PetType = 'babyduck' | 'femaleduck' | 'maleduck' | 'llama' | 'dog';
// pets you buy with coins instead of getting from quests
export type ShopPetType = 'cat' | 'bunny' | 'fox';
export type AnyPetType = PetType | ShopPetType;

export type Pet = {
  id: AnyPetType;
  petName: string;
  petType: AnyPetType;
};

export type UserProfile = {
  username: string;
  email: string;
  avatar: string;
  petCount: number;
  coins?: number;
};

export const COINS_PER_QUEST = 20;

// no art for these yet so they just show a colored paw
export const SHOP_PETS: { petType: ShopPetType; petName: string; price: number; color: string }[] = [
  { petType: 'cat', petName: 'Cat', price: 30, color: '#c9a27e' },
  { petType: 'bunny', petName: 'Bunny', price: 40, color: '#b7a3c9' },
  { petType: 'fox', petName: 'Fox', price: 60, color: '#d08a5b' },
];

export const PET_CATALOG: { petType: PetType; petName: string; image: number; questsRequired: number }[] = [
  { petType: 'babyduck', petName: 'Baby Duck', image: require('../assets/babyduck.png'), questsRequired: 1 },
  { petType: 'femaleduck', petName: 'Female Duck', image: require('../assets/femaleduck.png'), questsRequired: 2 },
  { petType: 'maleduck', petName: 'Male Duck', image: require('../assets/maleduck.png'), questsRequired: 3 },
  { petType: 'llama', petName: 'Llama', image: require('../assets/llama.png'), questsRequired: 4 },
  { petType: 'dog', petName: 'Dog', image: require('../assets/dog.png'), questsRequired: 5 },
];

export async function ensureUserProfile(user: User, username?: string) {
  const userRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userRef);
  if (snapshot.exists()) {
    const existing = snapshot.data();
    const missingFields: Record<string, unknown> = {};
    if (!existing.username) missingFields.username = username?.trim() || user.displayName || user.email?.split('@')[0] || 'Adventurer';
    if (!existing.email) missingFields.email = user.email || '';
    if (!existing.avatar) missingFields.avatar = 'avatar3s.png';
    if (typeof existing.petCount !== 'number') missingFields.petCount = 0;
    if (typeof existing.coins !== 'number') missingFields.coins = 0;
    if (!existing.createdAt) missingFields.createdAt = serverTimestamp();
    if (!existing.lastUpdated) missingFields.lastUpdated = serverTimestamp();
    if (Object.keys(missingFields).length) await setDoc(userRef, missingFields, { merge: true });
    return;
  }

  await setDoc(userRef, {
    username: username?.trim() || user.displayName || user.email?.split('@')[0] || 'Adventurer',
    email: user.email || '',
    avatar: 'avatar3s.png',
    petCount: 0,
    coins: 0,
    createdAt: serverTimestamp(),
    lastUpdated: serverTimestamp(),
  });
}

export async function updateUserAvatar(uid: string, avatar: string) {
  await setDoc(doc(db, 'users', uid), { avatar, lastUpdated: serverTimestamp() }, { merge: true });
}

export async function completeQuestForUser(
  uid: string,
  questname: string,
  discoveryType: DiscoveryType,
): Promise<Pet | null> {
  const userRef = doc(db, 'users', uid);
  const questRef = doc(collection(db, 'users', uid, 'completed_quests'));

  return runTransaction(db, async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    if (!userSnapshot.exists()) throw new Error('Your player profile is not ready yet. Please try again.');

    const petCount = Math.max(0, Number(userSnapshot.data().petCount) || 0);
    const coins = Math.max(0, Number(userSnapshot.data().coins) || 0);
    const newPet = PET_CATALOG[petCount];

    transaction.set(questRef, { questname, completedAt: serverTimestamp(), discoveryType });
    if (newPet) {
      transaction.set(doc(db, 'users', uid, 'pets', newPet.petType), {
        petName: newPet.petName,
        petType: newPet.petType,
      });
    }
    transaction.update(userRef, {
      petCount: newPet ? petCount + 1 : petCount,
      coins: coins + COINS_PER_QUEST,
      lastUpdated: serverTimestamp(),
    });

    return newPet ? { id: newPet.petType, petName: newPet.petName, petType: newPet.petType } : null;
  });
}

// doesn't touch petCount so quest pets still unlock in order
export async function adoptPetWithCoins(uid: string, petType: ShopPetType) {
  const shopPet = SHOP_PETS.find((pet) => pet.petType === petType);
  if (!shopPet) throw new Error("That pet isn't available.");
  const userRef = doc(db, 'users', uid);
  const petRef = doc(db, 'users', uid, 'pets', petType);

  await runTransaction(db, async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    const petSnapshot = await transaction.get(petRef);
    if (!userSnapshot.exists()) throw new Error('Your player profile is not ready yet. Please try again.');
    if (petSnapshot.exists()) throw new Error(`You already adopted ${shopPet.petName}.`);

    const coins = Math.max(0, Number(userSnapshot.data().coins) || 0);
    if (coins < shopPet.price) throw new Error(`You need ${shopPet.price - coins} more coins.`);

    transaction.set(petRef, { petName: shopPet.petName, petType: shopPet.petType });
    transaction.update(userRef, { coins: coins - shopPet.price, lastUpdated: serverTimestamp() });
  });
}