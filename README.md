# LinkHub

One link that holds everything you want people to find — your code, your work, your socials — in the order you choose.

**[See it live →](https://social-links-eight-nu.vercel.app/)**

Built with React 19, Firebase and Tailwind CSS. Deployed on Vercel.

<!--
  SCREENSHOTS — add two images to docs/ and uncomment these three lines.
  A recruiter decides in about ten seconds, and a picture does more than any
  paragraph below it.

  ![The dashboard, where you add and reorder links](docs/dashboard.png)
  ![A public profile, grouped by category](docs/public-profile.png)
-->

---

## What it does

- **One address for everything.** Sign in with Google, add your links, share a single URL.
- **You choose the order.** Drag links into place, or use the arrow keys. The order you leave them in is the order visitors see.
- **Pick your own name.** Claim a username and your page answers at `/yourname` instead of a random ID.
- **Groups itself.** Links file under Work, Code, Social and Contact so visitors find one thing fast.
- **Dark and light themes** with five accent colours, and your choice carries over to your public page.
- **No ads, no analytics, no tracking scripts.**

## Built with

| Layer | Choice |
| --- | --- |
| Frontend | React 19, React Router 7 |
| Styling | Tailwind CSS 4, CSS custom properties |
| Backend | Firebase — Cloud Firestore, Google Authentication |
| Build | Vite 8 |
| Hosting | Vercel |

No server of my own: the browser talks to Firestore directly, and Firestore's security rules are the thing standing between a request and the data.

---

## Engineering highlights

The five decisions I'd want to talk through in an interview.

**Usernames are unique, without a unique constraint.**
Firestore has no equivalent of a `UNIQUE` column. I added a `/usernames/{name}` collection mapping each claimed name to a user ID, which also makes resolving a profile a single document read instead of a query. Changing a username has to delete the old mapping, write the new one and update the profile together — so it runs as an atomic `writeBatch`, and the security rules verify the mapping with `getAfter()` to confirm the claim lands in the same commit. Partway-applied renames are impossible.

**The security rules do real validation, not just ownership checks.**
Link URLs are matched against an `http(s)` pattern *in the rules*, so a `javascript:` URL can't be stored even by calling the API directly and bypassing the UI. Avatars are restricted to `https`. The user document is locked to a single `profile` key, because the document is publicly readable for public profiles — that way any private field added later fails loudly instead of silently becoming public. Orphaned usernames can be reclaimed, since Firestore doesn't cascade deletes and a removed account would otherwise hold its name forever.

**Firestore loads only when it's needed.**
The whole Firebase SDK was on the critical path, so someone who just opened the landing page downloaded a database client they'd never use. Firestore is now imported dynamically. The import alone wasn't enough — the bundler config was grouping it into the same chunk as authentication, which *is* needed on first paint, so the chunk came back eagerly. Splitting the group took the first load from roughly **875 kB to 423 kB**; Firestore's 568 kB now arrives only after sign-in.

**Drag-and-drop built from scratch, and reachable by keyboard.**
The established libraries hadn't caught up to React 19, so reordering is a custom `useDragReorder` hook over the native HTML5 drag API. Dragging is pointer-only by nature, and reordering is the main thing this app does — so the drag handle is also a focusable button where the arrow keys move a row and Home/End jump to the ends. Rows keep their React key through a move, so focus follows the row you're moving.

**Optimistic updates that roll back.**
Adding, editing, reordering and deleting all update the UI first and reconcile with Firestore after, so the interface never waits on the network. Each one snapshots the previous state and restores it if the write fails. The mutation callbacks read the list through a ref rather than depending on it, which keeps them from being rebuilt on every change and from capturing a stale copy mid-flight.

---

## How the data is shaped

```mermaid
erDiagram
    users {
        string uid PK "Document ID — the Firebase Auth UID"
        object profile "name, bio, avatar, username, theme"
    }
    links {
        string id PK "Document ID"
        string platform "e.g. GitHub"
        string url "https only, enforced in rules"
        string category "e.g. Coding"
        int order "Sort index"
    }
    usernames {
        string username PK "Document ID, lowercase"
        string uid "The user who claimed it"
    }

    users ||--o{ links : "owns (subcollection)"
    users ||--o| usernames : "claims"
```

<details>
<summary>Collections in detail</summary>

**`/users/{userId}`** — document ID is the Firebase Auth UID.

```json
{
  "profile": {
    "name": "Nithin Radarapu",
    "bio": "Developer",
    "avatar": "https://api.dicebear.com/7.x/notionists/svg?seed=Nithin",
    "username": "nithin"
  }
}
```

**`/users/{userId}/links/{linkId}`** — one document per link.

```json
{
  "platform": "GitHub",
  "url": "https://github.com/NITHINradarapu",
  "category": "Coding",
  "order": 0
}
```

**`/usernames/{username}`** — the uniqueness index, document ID is the lowercased name.

```json
{ "uid": "aBcdEFG123456789" }
```

</details>

<details>
<summary>Other things worth knowing</summary>

- **Route collisions.** A catch-all `/:username` route sits alongside real paths like `/login` and `/about`. React Router ranks static paths above dynamic ones, and a reserved-name list blocks anyone from claiming a username that matches an app route.
- **Favicons for custom domains.** Unrecognised domains fall back to Google's favicon service, with an `onError` handler that swaps in a generic icon when the request fails.
- **SPA routing on Vercel.** `vercel.json` rewrites every path to `index.html` so deep links like `/yourname` reach React Router instead of a 404. It also sets CSP and related security headers.
- **Motion.** One easing curve and three durations across the app, all of it inside `prefers-reduced-motion`.

</details>

---

## Running it locally

```bash
git clone https://github.com/NITHINradarapu/SocialLinks.git
cd SocialLinks
npm install
```

Create a `.env.local` in the project root with your Firebase web config:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Then:

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run lint     # lint
```

Security rules live in `firestore.rules` and deploy separately:

```bash
firebase deploy --only firestore:rules
```

---

Built by **[Nithin Radarapu](https://github.com/NITHINradarapu)** · [radarapunithin05@gmail.com](mailto:radarapunithin05@gmail.com)
