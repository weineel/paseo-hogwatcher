import type { PluginWorkspaceLayoutState } from "@getpaseo/plugin/client";
import type { AgentProcessGroup } from "../../shared/process-monitor";

export function firstTarget(
  tabs: AgentProcessGroup[],
  layout: Pick<PluginWorkspaceLayoutState, "panes" | "tabs">,
) {
  const byId = new Map(layout.tabs.map((tab) => [tab.id, tab]));
  const ordered = layout.panes.flatMap((pane) => pane.tabIds.map((id) => byId.get(id)));
  for (const key of ["agentId", "terminalId"] as const) {
    const candidates = tabs.filter((t) => t[key]);
    if (!candidates.length) continue;
    for (const tab of ordered) {
      if (tab?.panelId !== (key === "agentId" ? "paseo/agent" : "paseo/terminal")) continue;
      const match = candidates.find((t) => t[key] === tab.params[key]);
      if (match) return match;
    }
    return candidates.sort((a, b) => a.id.localeCompare(b.id))[0];
  }
}
