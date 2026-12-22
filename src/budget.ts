// Reserve the second full geometry pass for small companies and ultra quality.
// Decide once per scene. No shader recompilation when a wave dies.
export function lightingBudget(q: number, population: number) {
  const crowd = population > 32;
  return {
    ssao: q === 3 || (q === 2 && !crowd),
    // Hero and boss cast independently. All ordinary actors keep contact shadows.
    casters: crowd ? [0, 8, 14, 24][q] : Infinity,
    near: crowd ? [3.2, 3.2, 4, 5][q] : q >= 2 ? 5 : 3.7,
  };
}
