// Personalisation survey data. Fields > roles > everyday activities.
// pack: which scenario pack plays. Own weeks: receptionist (the reference journey), nurse, teacher and retail. Every other role plays the general week.
// Fictional only. We never ask for an employer, customers or business data.

const acts = (...a) => a.map(([id, label]) => ({ id, label }));
const GENERIC = acts(["reply", "Reply to customers or colleagues"], ["plan", "Plan and organise work"], ["report", "Prepare reports or documents"], ["decide", "Make decisions with others"]);

export const FIELDS = [
  { id: "healthcare", label: "Healthcare", roles: [{ label: "Nurse", pack: "nurse" }, "Doctor", { label: "Care assistant", pack: "nurse" }, { label: "Medical secretary", pack: "nurse" }, "Pharmacist"] ,
    acts: acts(["patients", "Talk with patients and families"], ["records", "Update patient records"], ["handover", "Prepare shift handovers"], ["plan", "Plan appointments"]) },
  { id: "education", label: "Education", roles: [{ label: "Teacher", pack: "teacher" }, { label: "Teaching assistant", pack: "teacher" }, { label: "School leader", pack: "teacher" }, { label: "Student counsellor", pack: "teacher" }, "Trainer"],
    acts: acts(["lessons", "Prepare lessons"], ["feedback", "Give feedback on work"], ["parents", "Write to parents or students"], ["plan", "Plan schedules"]) },
  { id: "hospitality", label: "Hospitality",
    roles: [
      { label: "Hotel receptionist", pack: "receptionist",
        acts: acts(["guests", "Reply to guests"], ["bookings", "Manage bookings"], ["complaints", "Handle complaints"], ["colleagues", "Coordinate colleagues"], ["payments", "Process payments"], ["shifts", "Plan shifts"]) },
      "Restaurant employee", "Hotel manager", "Chef", "Housekeeping employee", "Event coordinator"],
    acts: acts(["guests", "Help guests"], ["bookings", "Handle reservations"], ["orders", "Order supplies"], ["plan", "Plan shifts"]) },
  { id: "finance", label: "Finance and insurance", roles: ["Financial adviser", "Accountant", "Claims handler", "Bank employee", "Controller"],
    acts: acts(["clients", "Advise clients"], ["reports", "Prepare financial reports"], ["claims", "Assess claims or requests"], ["check", "Check figures"]) },
  { id: "technology", label: "Technology", roles: ["Software developer", "IT support", "Product manager", "Data analyst", "Designer"],
    acts: acts(["build", "Build or fix things"], ["support", "Help users"], ["docs", "Write documentation"], ["analyse", "Analyse data"]) },
  { id: "energy", label: "Energy and utilities", roles: ["Engineer", "Field technician", "Planner", "Customer service", "Project manager"],
    acts: acts(["inspect", "Inspect or maintain"], ["reports", "Write reports"], ["customers", "Help customers"], ["plan", "Plan work"]) },
  { id: "government", label: "Government", roles: ["Policy adviser", "Case worker", "Administrative officer", "Inspector", "Manager"],
    acts: acts(["cases", "Handle cases"], ["letters", "Write letters"], ["policy", "Prepare policy notes"], ["citizens", "Help citizens"]) },
  { id: "retail", label: "Retail", roles: [{ label: "Shop assistant", pack: "retail" }, { label: "Store manager", pack: "retail" }, "Buyer", { label: "Customer service", pack: "retail" }, { label: "Visual merchandiser", pack: "retail" }],
    acts: acts(["customers", "Help customers"], ["stock", "Manage stock"], ["plan", "Plan staff"], ["complaints", "Handle complaints"]) },
  { id: "manufacturing", label: "Manufacturing", roles: ["Operator", "Quality inspector", "Maintenance technician", "Production planner", "Team leader"],
    acts: acts(["quality", "Check quality"], ["maintain", "Maintain machines"], ["plan", "Plan production"], ["reports", "Write shift reports"]) },
  { id: "logistics", label: "Logistics and transport", roles: ["Planner", "Driver", "Warehouse employee", "Customer service", "Dispatcher"],
    acts: acts(["routes", "Plan routes or shipments"], ["customers", "Update customers"], ["stock", "Track stock"], ["issues", "Solve delivery problems"]) },
  { id: "construction", label: "Construction", roles: ["Site manager", "Engineer", "Tradesperson", "Project manager", "Estimator"],
    acts: acts(["plan", "Plan work on site"], ["quotes", "Prepare quotes"], ["safety", "Check safety"], ["clients", "Update clients"]) },
  { id: "services", label: "Professional services", roles: ["Consultant", "Lawyer", "HR professional", "Office manager", "Marketing professional"],
    acts: acts(["clients", "Advise clients"], ["docs", "Write documents"], ["people", "Support people"], ["plan", "Plan projects"]) },
  { id: "other", label: "Other", roles: [], acts: GENERIC }
].map(f => ({ ...f, roles: [...f.roles.map(r => typeof r === "string" ? { label: r } : r), { label: "Other", other: true }]
  .map(r => ({ id: r.label.toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, ""), pack: "general", acts: null, ...r })) }));

export const fieldOf = id => FIELDS.find(f => f.id === id);
export const roleOf = (fid, rid) => fieldOf(fid)?.roles.find(r => r.id === rid);
export const actsFor = (fid, rid) => [...(roleOf(fid, rid)?.acts || fieldOf(fid)?.acts || GENERIC), { id: "other", label: "Other" }];
export const packFor = p => p && !p.general ? (roleOf(p.field, p.role)?.pack || "general") : "general";
export const roleLabel = p => !p || p.general ? "General workplace" : (p.roleOther || roleOf(p.field, p.role)?.label || "Your role");
