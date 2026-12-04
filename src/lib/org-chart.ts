import type { OrgPosition } from "@/lib/fixtures/org-chart";

export interface OrgNode extends OrgPosition {
  children: OrgNode[];
}

/**
 * Builds a tree from a flat `reportsTo`-referenced list. Positions
 * whose `reportsTo` points to a non-existent id are treated as roots.
 * Cycles (a position that is its own ancestor, directly or through a
 * chain) are broken rather than rendered — master brief 6:
 * "Prevent cycles and protect sensitive employee details."
 */
export function buildOrgTree(positions: OrgPosition[]): OrgNode[] {
  const byId = new Map<string, OrgNode>(
    positions.map((p) => [p.id, { ...p, children: [] }]),
  );

  function isDescendant(ancestorId: string, nodeId: string): boolean {
    let current = byId.get(nodeId)?.reportsTo ?? null;
    const seen = new Set<string>();
    while (current) {
      if (current === ancestorId) return true;
      if (seen.has(current)) break; // already-broken cycle elsewhere
      seen.add(current);
      current = byId.get(current)?.reportsTo ?? null;
    }
    return false;
  }

  const roots: OrgNode[] = [];

  for (const node of byId.values()) {
    const parent = node.reportsTo ? byId.get(node.reportsTo) : null;
    if (!parent) {
      roots.push(node);
      continue;
    }
    if (isDescendant(node.id, parent.id)) {
      // parent reports (directly or transitively) to this node — a
      // cycle. Drop the link and surface this node as a root instead
      // of looping forever.
      roots.push(node);
      continue;
    }
    parent.children.push(node);
  }

  return roots;
}
