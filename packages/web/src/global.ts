import { createGhostKeyClient, mountGhostKeyButton } from "./index";

const api = {
  createGhostKeyClient,
  mountGhostKeyButton,
};

(window as unknown as { GhostKey?: typeof api }).GhostKey = api;

export { createGhostKeyClient, mountGhostKeyButton };
