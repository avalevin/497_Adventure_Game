import { collection, doc, getDoc, getDocs, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../../firebase';


export type DiscoveryType = 'picture' | 'drawing' | 'recording' | 'camera' | 'text';
export type PetType = 'babyduck' | 'femaleduck' | 'maleduck' | 'llama' | 'dog' | 'alligator' | 'bumblebee' | 'snail' | 'bird';
export type ExplorerCapColor = 'teal' | 'yellow' | 'red' | 'none';
export const PET_ADOPTION_COST = 30;

export type Pet = {
  id: PetType;
  petName: string;
  petType: PetType;
};

export type UserProfile = {
  username: string;
  email: string;
  avatar: string;
  explorerCapColor?: ExplorerCapColor;
  petCount: number;
  coins: number;
};

export const COINS_PER_QUEST = 20;

export const PET_CATALOG: { petType: PetType; petName: string; image: number }[] = [
  { petType: 'babyduck', petName: 'Baby Duck', image: require('../assets/babyduck.png') },
  { petType: 'femaleduck', petName: 'Female Duck', image: require('../assets/femaleduck.png') },
  { petType: 'maleduck', petName: 'Male Duck', image: require('../assets/maleduck.png') },
  { petType: 'llama', petName: 'Llama', image: require('../assets/llama.png') },
  { petType: 'dog', petName: 'Dog', image: require('../assets/dog.png') },
  { petType: 'alligator', petName: 'Alligator', image: require('../assets/alligator.png') },
  { petType: 'bumblebee', petName: 'Bumblebee', image: require('../assets/bumblebee.png') },
  { petType: 'snail', petName: 'Snail', image: require('../assets/snail.png') },
  { petType: 'bird', petName: 'Bird', image: require('../assets/bird.png') },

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

  try {
    await setDoc(userRef, {
      username: username?.trim() || user.displayName || user.email?.split('@')[0] || 'Adventurer',
      email: user.email || '',
      avatar: 'avatar3s.png',
      petCount: 0,
      coins: 0,
      createdAt: serverTimestamp(),
      lastUpdated: serverTimestamp(),
    });
  } catch (createError) {
    // another part of the app may have just created the profile at the same time
    const retry = await getDoc(userRef);
    if (!retry.exists()) throw createError;
  }
}

export async function updateUserAvatar(uid: string, avatar: string) {
  await setDoc(doc(db, 'users', uid), { avatar, lastUpdated: serverTimestamp() }, { merge: true });
}

export async function updateUserExplorerCapColor(uid: string, explorerCapColor: ExplorerCapColor) {
  await setDoc(doc(db, 'users', uid), { explorerCapColor, lastUpdated: serverTimestamp() }, { merge: true });
}

export async function completeQuestForUser(
  uid: string,
  questname: string,
  discoveryType: DiscoveryType,
  response?: string,
): Promise<{ coinsAwarded: number; coinBalance: number }> {
  const userRef = doc(db, 'users', uid);
  const questRef = doc(collection(db, 'users', uid, 'completed_quests'));

  return runTransaction(db, async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    if (!userSnapshot.exists()) throw new Error('Your player profile is not ready yet. Please try again.');

    const coins = Math.max(0, Number(userSnapshot.data().coins) || 0);
    const coinBalance = coins + COINS_PER_QUEST;

    transaction.set(questRef, {
      questname,
      completedAt: serverTimestamp(),
      discoveryType,
      ...(response ? { response: response.slice(0, 1000) } : {}),
    });
    transaction.update(userRef, {
      coins: coinBalance,
      lastUpdated: serverTimestamp(),
    });

    return { coinsAwarded: COINS_PER_QUEST, coinBalance };
  });
}

export async function adoptPetWithCoins(uid: string, petType: PetType) {
  const pet = PET_CATALOG.find((catalogPet) => catalogPet.petType === petType);
  if (!pet) throw new Error("That pet isn't available.");
  const userRef = doc(db, 'users', uid);
  const petRef = doc(db, 'users', uid, 'pets', petType);

  return runTransaction(db, async (transaction) => {
    const [userSnapshot, petSnapshot] = await Promise.all([transaction.get(userRef), transaction.get(petRef)]);
    if (!userSnapshot.exists()) throw new Error('Your player profile is not ready yet. Please try again.');
    if (petSnapshot.exists()) throw new Error(`You already adopted ${pet.petName}.`);

    const coins = Math.max(0, Number(userSnapshot.data().coins) || 0);
    if (coins < PET_ADOPTION_COST) throw new Error(`You need ${PET_ADOPTION_COST - coins} more coins.`);

    transaction.set(petRef, { petName: pet.petName, petType: pet.petType, adoptedAt: serverTimestamp() });
    transaction.update(userRef, {
      coins: coins - PET_ADOPTION_COST,
      petCount: Math.max(0, Number(userSnapshot.data().petCount) || 0) + 1,
      lastUpdated: serverTimestamp(),
    });
    return coins - PET_ADOPTION_COST;
  });
}
// names of every quest this player has already finished
export async function getCompletedQuestNames(uid: string): Promise<string[]> {
  const snapshot = await getDocs(collection(db, 'users', uid, 'completed_quests'));
  return snapshot.docs.map((questDoc) => String(questDoc.data().questname));
}

// change the player's display name
export async function updateUsername(uid: string, username: string) {
  const trimmed = username.trim();
  if (!trimmed) throw new Error('Name can’t be empty.');
  if (trimmed.length > 40) throw new Error('Name must be 40 characters or less.');
  await setDoc(doc(db, 'users', uid), { username: trimmed, lastUpdated: serverTimestamp() }, { merge: true });
}
