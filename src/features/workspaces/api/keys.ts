export const workspaceKeys = {
  all: ["workspaces"] as const,
  scope: (ws: string) => ["ws", ws] as const,
};
