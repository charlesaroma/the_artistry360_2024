# 16 — Mobile App (Flutter)

**Rule:** the app is a *reader app*. Members sign in and watch; they never pay inside it. Plans and films are bought on stream.theartistry360.com through PesaPal. The app and both websites talk to one API (`17-api-server.md`).

Status: design (30 Sep 2026). A separate repo, `artistry360_app`, starts in PRD phase 4 (2–30 Nov).

## 1. Scope (v1)

| Area | What |
|---|---|
| Start | Splash (Orbit A draws in, `docs/brand/README.md`), sign in, create account |
| Sign in | Email and password, Google, **Sign in with Apple** (App Store rule 4.8 requires it whenever Google login is offered). Forgot password opens the web page |
| Browse | Home (hero, rows set in Studio › Stream Site), Films (type tabs, genre), search |
| Title | Poster, age-rating badge and content warnings, story, cast and crew, **seasons and episodes** for series, rate (like, love, not for me), My List, share |
| Player | See section 7 |
| My List | Saved titles and Continue Watching |
| Live classes | Timetable, reminders, join the live stream, class chat |
| Account | Membership (read-only: plan, renewal, films bought), Security (name, phone, email, password, sign out of all devices), Playback (auto next, skip intro, subtitles, data saver), Viewing activity, Privacy & data with **delete account in the app** (App Store rule 5.1.1(v)). The same set as the web's `/account` |
| Legal | Terms, Privacy, Refunds, Community, Cookies & Ads, Copyright: the web pages in an in-app browser |

Not in v1: downloads (PRD: none), Chromecast and AirPlay casting, profiles, comments (read-only later).

## 2. Reader-app rules

Apple and Google require their own billing (15–30% commission) for anything sold inside an app. Selling only on the web avoids that, the way Netflix and Spotify do, as long as the app keeps to these rules:

- No prices, no Buy or Subscribe buttons, and no links or instructions pointing to web checkout.
- A locked title says, neutrally, "This title isn't included in your plan." It doesn't mention prices or the website.
- Free titles play, with ads (section 3).
- A new purchase on the web shows in the app on its next refresh (`GET auth/me`).
- Re-check the exact wording against Apple's and Google's policies of the day before each submission.

## 3. Stack

| Need | Choice | Why |
|---|---|---|
| Framework | Flutter (stable), Dart 3 | One codebase for Android and iOS (MOU 3E) |
| Environments | Flavors dev, staging and prod; `--dart-define=API_BASE_URL=…` | The same builds point at different APIs |
| State | **Riverpod 3** + `riverpod_generator` + `riverpod_lint` | Section 5 |
| Routing | `go_router` | Typed routes, deep links, redirect when signed out |
| HTTP | `dio` with interceptors | Auth, refresh, retry and error mapping in one place |
| Models | `freezed` + `json_serializable`, generated from the API's OpenAPI spec | The same shapes as the web; never typed by hand twice |
| Secrets | `flutter_secure_storage` | The refresh token only (Keychain, Keystore) |
| Preferences | `shared_preferences` | Playback settings: auto next, skip intro, subtitles, data saver |
| Video | `video_player` (ExoPlayer and AVPlayer: HLS, picture-in-picture) with our own controls | Native players handle HLS best. Spike `media_kit` in week 1 in case quality or subtitle track choice needs it |
| Ads | `interactive_media_ads` (IMA pre-roll, the same VAST tag as the web) and `google_mobile_ads` (AdMob, MOU) | Free tier only; subscribers see none |
| Push | `firebase_messaging` (FCM; APNs through Firebase) + `flutter_local_notifications` | Live class reminders |
| Crashes | Firebase Crashlytics | |
| Live chat | `socket_io_client` | The same Socket.IO server as the web |

**Why not TanStack Query?** It has no official Flutter version; it's a JavaScript library. The community Dart copies (`fquery`, `cached_query`) are one- or two-person projects, too small to bet a client app on. Riverpod 3 covers the same ideas and is the most widely used choice in Flutter (section 5).

## 4. Folders

Feature-first, with the same layering as the web (component → query hook → service → transport):

```
lib/
├── main_dev.dart · main_staging.dart · main_prod.dart
├── app/            bootstrap, router (go_router), theme (brand tokens as a ThemeExtension)
├── core/
│   ├── api/        dio client, interceptors, ApiError (the { error: { code, message, details } } envelope)
│   ├── auth/       session notifier, token store (secure storage)
│   ├── realtime/   socket client → provider invalidation
│   ├── env/        flavors and config
│   └── storage/    catalogue cache, preferences
└── features/
    └── <feature>/          auth, home, films, title, player, my_list, search, live_classes, account, legal
        ├── data/           repository + DTOs: the only layer that calls the API
        ├── application/    Riverpod providers and notifiers
        └── presentation/   screens and widgets: read providers only
```

`import_lint` enforces it: `presentation/` never imports `data/` or `core/api/`, just as the web's ESLint rule keeps components away from services.

## 5. State management (Riverpod 3)

Three kinds of state, the same split as the web (`14-state-management.md`):

| Kind | Where |
|---|---|
| Server data (catalogue, title, My List, progress, payments) | Riverpod providers over repositories |
| Session (who is signed in) | `sessionProvider` |
| UI (a tab, a form field) | The widget itself; the player's state lives in a scoped `PlayerController` notifier, never in the cache |

The web's TanStack Query ideas, in Riverpod:

| Web (TanStack Query) | App (Riverpod) |
|---|---|
| Query key `["site", "title", id]` | `titleProvider(id)`: a generated family, whose argument is the key |
| Loading, error, data | `AsyncValue` and its `.when(...)` |
| `staleTime`, `gcTime` | Providers auto-dispose when unused. `ref.cacheFor(duration)`, a small extension over `ref.keepAlive()` plus a timer, keeps catalogue data warm |
| Retry, pause when off-screen | Built in to Riverpod 3 |
| `invalidateQueries` after a write | `ref.invalidate(myListProvider)` in the notifier, after the repository call |
| Optimistic update (watchlist toggle) | The `AsyncNotifier` sets the new state first and restores the old one on error |
| `MemberContext` and the `["member", id]` realm | `sessionProvider` (`AsyncNotifier<Member?>`). Every member provider watches it, so signing out or switching account resets all member data at once |
| Persist only `["site", …]` | Catalogue JSON cached on disk for an instant cold start. Member data is never persisted; only the refresh token, in secure storage |
| Socket events → `invalidateQueries` (web plan section 7) | `core/realtime` maps each server event to `ref.invalidate(...)` |

Example:

```dart
@riverpod
Future<Title> title(Ref ref, String id) async {
  ref.cacheFor(const Duration(minutes: 5));
  return ref.watch(catalogueRepositoryProvider).title(id);
}

@riverpod
class MyList extends _$MyList {
  @override
  Future<List<String>> build() {
    ref.watch(sessionProvider); // a new member, a new list
    return ref.watch(libraryRepositoryProvider).myList();
  }

  Future<void> toggle(String titleId) async {
    final before = await future;
    // A new list, never an edit of `before`, so the rollback restores it exactly.
    state = AsyncData(before.contains(titleId) ? before.where((id) => id != titleId).toList() : [titleId, ...before]);
    try {
      await ref.read(libraryRepositoryProvider).toggle(titleId);
    } catch (e, st) {
      state = AsyncData(before); // roll back
      Error.throwWithStackTrace(e, st);
    }
  }
}
```

## 6. Sign-in and tokens

- The API returns a short access token (15 minutes) and a refresh token in the response body; mobile has no cookies. The refresh token goes into secure storage and is rotated on every refresh (`17-api-server.md`, section 5).
- A dio interceptor catches a 401, refreshes once, holds other requests until then, and retries them. If the refresh fails, the session ends and the router sends the member to sign in.
- Google and Apple sign in natively (`google_sign_in`, `sign_in_with_apple`). The app sends the ID token to `auth/google` or `auth/apple`, which returns our own tokens.
- Account › Security › Sign out of all devices calls the API to revoke every session, including this one.

## 7. Player

- Every play asks `POST streaming/playback` for a **signed, short-lived HLS URL**. The server checks the plan, purchase or free-with-ads access; the app never decides access itself.
- The same behaviour as the web player:
  - resume where you stopped, per episode;
  - auto next;
  - skip intro;
  - subtitles;
  - data saver (capped at 480p);
  - the "Rated PG · Language" notice;
  - double-tap to seek, and picture-in-picture.
- Free tier: an IMA pre-roll (the Studio's ad settings), plus AdMob placements agreed with the Client.
- Protection: Android `FLAG_SECURE` blocks screenshots and screen recording of the player. iOS detects screen capture and blurs the video.

## 8. Live classes

A timetable from `GET academy/live-classes?upcoming=true`, then:
- **Remind me:** a local notification, plus a server push if the class time changes.
- **Join:** the live HLS stream.
- **Chat:** a Socket.IO room for the class.

## 9. Deep links

Universal Links (iOS) and App Links (Android) for `stream.theartistry360.com/title/*` and `/watch/*`, so a shared film link opens the app when it's installed and the website when it isn't. The stream site serves `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` from `public/`.

## 10. Quality and release

- **Tests:**
  - repositories against a mocked dio;
  - providers with `ProviderContainer` overrides;
  - widget and golden tests for the main screens;
  - `integration_test` for sign in → play → My List.
- **CI:** Codemagic, or GitHub Actions with Fastlane, builds signed releases to the Client's store accounts (MOU 9.1: Apple USD 99 per year, Google Play USD 25 once).
- **Store listing:** privacy labels (Apple) and the data safety form (Google), taken from the Privacy Policy (`15-legal.md`). Screenshots in the brand style. TestFlight and Play internal testing before release.
- **Forced updates:** on launch the app reads `GET app/config` and blocks versions below the minimum (`17-api-server.md`, section 9).

## 11. Phases (PRD phase 4, 2–30 Nov)

Each phase needs the API modules from `17-api-server.md`, section 11, live first.

| # | Phase | Includes |
|---|---|---|
| A1 | Shell | Flavors, theme, router, dio and errors, sign in (email, Google, Apple), home, Films, title page |
| A2 | Watching | Player, progress and resume, series, My List, search, Account |
| A3 | Live and ads | Live classes, chat, reminders and push, IMA and AdMob |
| A4 | Release | Deep links, store listings, privacy forms, TestFlight and internal testing, release |
