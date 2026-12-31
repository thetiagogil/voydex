/*
 * Two places of one region can't share a name, so a path the game gives the
 * same name twice says which routes it joins: "Underground Path (Routes 5
 * and 6)". Where there is room for a second line, the name stands alone and
 * the routes go under it. Every other place's name is said whole.
 */
export const splitPlaceName = (
  name: string,
): { name: string; routes: string | null } => {
  const [, short, routes] = name.match(/^(.+) \((Routes \d+ and \d+)\)$/) ?? [];

  return short && routes ? { name: short, routes } : { name, routes: null };
};
