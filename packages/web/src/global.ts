import { createGhostKeyClient, mountGhostKeyButton } from "./index";

const api = {
  createGhostKeyClient,
  mountGhostKeyButton,
};

declare global {
  interface Window {
    GhostKey: typeof api;
  }
}

window.GhostKey = api;

export { createGhostKeyClient, mountGhostKeyButton };
