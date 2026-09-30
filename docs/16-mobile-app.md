# 16 — Mobile App (Flutter)

**The app's docs live with the app:** `/Users/mac/My Stuff/Software Dev/Flutter Apps/the-artistry360-streaming-app/docs/` (`README.md` and `01-app-plan.md`). Keep them there, and keep this file as a pointer only.

In short:
- **Reader app.** Members buy on stream.theartistry360.com (PesaPal) and sign in to watch; no in-app purchases (SRS section 11, chosen 30 Sep 2026).
- **Stack.** Flutter with Riverpod 3 state, go_router and dio; Android 8.0+ and iOS 15+ (SRS E-01 to E-09).
- **One API.** It shares the Node.js API with the websites and the Studio: `17-api-server.md` (this folder).
- **Status.** Phase A1 started 30 Sep 2026: theme, router, sign-in session, catalogue and account, with tests.
