/* Lazy Page */
// React.lazy for a page file. When the file fails to load (a weak connection, or the site was updated while the
// tab was open), main.jsx's vite:preloadError handler reloads the tab, and Vite then hands back nothing instead of
// the page. Waiting here (the page loader stays up) lets that reload finish, instead of crashing on the missing
// module. When no reload happens, Vite rethrows the error and the error box shows it as before.
import { lazy } from "react";

export const lazyPage = (load) => lazy(() => load().then((module) => module ?? new Promise(() => {})));
