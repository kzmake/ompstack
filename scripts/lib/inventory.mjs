import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

// The numbers the README figures were last rendered with. `pnpm figures` writes it.
export const FIGURE_COUNTS = ".github/assets/figures/counts.json";

const names = (dir, keep) => (existsSync(dir) ? readdirSync(dir).filter(keep) : []);

// What the generated plugin tree holds. The README figures show these numbers.
export function inventory(root, adapterSkill) {
  const skills = names(join(root, "skills"), (name) => existsSync(join(root, "skills", name, "SKILL.md")));
  const principles = skills.filter((name) => name.startsWith("principle-")).length;
  return {
    skills: skills.filter((name) => name !== adapterSkill).length - principles,
    principles,
    playbooks: names(join(root, "skills", "poteto-mode", "playbooks"), (name) => name.endsWith(".md")).length,
    agents: names(join(root, "agents"), (name) => name.endsWith(".md")).length,
    guide: names(join(root, "skills", adapterSkill, "guide"), (name) => /^\d+-.*\.md$/.test(name)).length,
  };
}
