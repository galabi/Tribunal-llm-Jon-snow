// "Judge A — Duty and Right (Kant)" reads better as a title with a line under it.
export function judgeTitle(name: string) {
  const match = /^(Judge \w+) — (.+) \((.+)\)$/.exec(name);
  return match ? { title: match[2], byline: `${match[1]}, after ${match[3]}` } : { title: name, byline: "" };
}
