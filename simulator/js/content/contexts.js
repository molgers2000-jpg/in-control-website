// Working worlds. One principle, many workplaces: scenarios pick a variant by the learner's first choice.
export const CONTEXTS = [
  { id: "people",   label: "I work with people",       hint: "Teaching, care, service, reception" },
  { id: "organize", label: "I organize things",        hint: "Planning, admin, operations" },
  { id: "info",     label: "I work with information",  hint: "Analysis, HR, finance, research" },
  { id: "make",     label: "I make or fix things",     hint: "Engineering, production, technical work" },
  { id: "create",   label: "I create things",          hint: "Design, writing, marketing" },
  { id: "lead",     label: "I lead people",            hint: "Managing a team or a business" }
];
export const pickVariant = (scenario, contexts) => {
  for (const c of contexts || []) if (scenario.variants[c]) return c;
  return "default";
};
