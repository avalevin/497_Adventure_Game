import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";
import { getStorage } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// Your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyC93WWZW33wJVIqZ1dYWq0hgU4bz_iLcyE",
  authDomain: "adventure-game-c5915.firebaseapp.com",
  projectId: "adventure-game-c5915",
  storageBucket: "adventure-game-c5915.firebasestorage.app",
  messagingSenderId: "1000210956402",
  appId: "1:1000210956402:web:101756b7777f1578cdc2eb",
};

// Initialize Firebase (avoid initializing it more than once)
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();


// Example firebase 
// {
//   username: "Explorer123",
//   email: "player@email.com",

//   avatar: {
//     character: "fox",
//     outfit: "blue",
//     accessory: "backpack"
//   },

//   createdAt: Timestamp,
//   lastUpdated: Timestamp
// }
// completed quests
// completedQuests/
//   find_a_leaf/
//     completedAt: Timestamp
//     discoveryType: "picture"

//   find_a_bird/
//     completedAt: Timestamp
//     discoveryType: "drawing"
// pets
// pets/
  // pet1/
  //   name: "Fluffy"
  //   species: "rabbit"

  // pet2/
  //   name: "Sparky"
  //   species: "dragon"

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = Platform.OS === "web"
  ? getAuth(app)
  : (() => {
      try {
        return initializeAuth(app, {
          persistence: getReactNativePersistence(AsyncStorage),
        });
      } catch (error) {
        if (error?.code === "auth/already-initialized") {
          return getAuth(app);
        }
        throw error;
      }
    })();
export const storage = getStorage(app);

export default app;
