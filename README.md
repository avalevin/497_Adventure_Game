# 497 Adventure Game
 
An outdoor adventure game for kids ages 6–10. Players get short real-world quests, put the device down to go explore, then come back to share what they found by drawing, taking a photo, or writing about it. Finishing quests earns coins, and coins adopt pets that move into the player's pond.
 
The device starts the adventure and records it, but it isn't the adventure. While a quest is running, the screen only shows the instructions and a timer.
 
Built by Ava Levine, Caitlin Cantrell, and Nina Clark for EECS 497 (Human-Centered Software Design and Development) at the University of Michigan.
 
## Features
 
- **Accounts:** sign up and log in with email and password. Progress is saved to the player's account.
- **Quests:** each player sees 4 quests picked at random from a bank of 20. A quest is only replaced when it's finished, and finished quests never come back.
- **Adventure Mode:** a 15-minute timer with the quest instructions, so kids can explore away from the screen.
- **Sharing a discovery:** draw it, take a photo, or write about it. Completing a quest earns 20 coins.
- **Pets:** adopt animals for 30 coins each. Adopted pets appear in the pond on the Home screen.
- **Avatar:** choose a skin tone and outfit, change your display name, and unlock the Explorer cap by collecting 4 pets.
- **Game Boy controls:** play with touch, or with the on-screen D-pad and Select button. The D-pad moves to the closest button in the direction you press.
- **Hand-drawn pixel art:** every avatar, animal, and background was drawn by our team. No AI-generated art.
## Tech stack
 
- [Expo](https://expo.dev) (SDK 57) and React Native, written in TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction/) for screens and navigation
- [Firebase](https://firebase.google.com) Authentication for accounts
- Cloud Firestore for player profiles, completed quests, and pets
- Firestore security rules (`firestore.rules`) so players can only read and change their own data
- AsyncStorage for each player's current list of quests
- `expo-camera` for photo responses
## Getting started
 
You'll need [Node.js](https://nodejs.org) (LTS) and access to this repo.
 
```bash
git clone https://github.com/avalevin/497_Adventure_Game.git
cd 497_Adventure_Game
npm install
npx expo start
```
 
Then press:
 
- `w` to open the app in your browser
- `i` to open it in the iOS Simulator, if you have Xcode installed
In the browser, use your browser's device toolbar (Chrome: Cmd+Option+I, then Cmd+Shift+M) to view the app at phone size.
 
To get the latest changes later:
 
```bash
git pull origin main
npm install
```
 
## Project structure
 
```
src/
  app/                  Screens (each file is a page in Expo Router)
    _layout.tsx         Root layout
    index.tsx           Home: your avatar and pets in the pond
    login.tsx           Sign up and log in
    quests.tsx          Pick a quest, Adventure Mode timer, share your discovery
    pets.tsx            Coins and adopting pets
    me.tsx              Avatar, display name, Explorer cap
    settings.tsx        Account info and log out
    tutorial.tsx        Tutorial
  components/
    frame.tsx           Shared Game Boy frame, tab buttons, and D-pad logic
    game-control.tsx    Buttons the D-pad and Select button can move to and press
    drawing-canvas.tsx  Drawing area for quest responses
  hooks/
    useUserData.ts      Loads the logged-in player's profile and pets
  lib/
    userData.ts         Firebase reads and writes: profiles, quests, coins, adopting
  assets/               Pixel art for avatars, animals, and backgrounds
firebase.js             Firebase app setup
firestore.rules         Firestore security rules
```
 
## Firebase
 
The Firebase config lives in `firebase.js`. Player data is stored in Firestore under:
 
- `users/{uid}`: username, email, avatar, coins, pet count
- `users/{uid}/completed_quests`: every finished quest and how it was shared
- `users/{uid}/pets`: adopted pets
### Security rules
 
`firestore.rules` controls what players are allowed to save. For example, coins can only go up by 20 for a quest or down by 30 for a pet, and only quest names and pets on the allowed lists are accepted.
 
**Editing `firestore.rules` in the repo does not change the live rules.** After changing it, someone with access to the Firebase project needs to publish it, either in the Firebase console (Firestore Database → Rules → paste → Publish) or with:
 
```bash
firebase deploy --only firestore:rules
```
 
If you add a new quest or pet in the code, add its name to `firestore.rules` too and publish, or saving it will fail with a permission error.
 
## Known limitations
 
- **Quests aren't verified.** Players have to share a response to finish a quest, but the app doesn't check that it matches the quest.
- **Coins:** a player who knows how to use Firebase directly could give themselves extra coins. Fully preventing this needs server-side code (Cloud Functions).
- **Old test accounts** made before coins existed may have leftover profile fields that block saving. Make a new account, or clean up the profile in the Firebase console.
## Future ideas
 
- Parent dashboard to see completed quests and set real-world rewards
- Checking that a photo matches the quest using computer vision
- More worlds to unlock as kids explore
- Accessibility: voice instructions and adjustable text size
- Sound recording as another way to share a discovery
- More avatar combinations and pet accessories
 
