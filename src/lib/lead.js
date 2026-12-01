// Applies a lead's details (injected by api/page.js as window.__LEAD__) onto the shared `agent` config,
// so the whole demo site is rendered for that person. Without a lead the generic demo is shown.
export function getLead() {
  const l = typeof window !== "undefined" ? window.__LEAD__ : null;
  return l && l.name ? l : null;
}

export function applyLead(agent, lead) {
  if (!lead) return agent;
  const first = lead.name.trim().split(/\s+/)[0];
  const initials = lead.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  agent.name = lead.name.trim();
  agent.initials = initials || agent.initials;
  if (lead.whatsapp) agent.whatsapp = lead.whatsapp;
  if (lead.phone) agent.phone = lead.phone;
  if (lead.email) agent.email = lead.email;
  if (lead.photo) agent.photo = lead.photo;
  if (lead.city) {
    agent.officeLocation = lead.city;
    agent.advisorHighlights = agent.advisorHighlights.map((h) => (h.title === "Location" ? { ...h, text: lead.city } : h));
  }

  agent.bio = [
    `${agent.name} is an insurance advisor${lead.city ? " based in " + lead.city : ""} who helps families think through life insurance and Tayyab Takaful options in plain language.`,
    `Every conversation is simple: understand your goals, explain the options clearly and point you to official product information before you decide.`,
  ];
  agent.demoBadge = `Website Concept Demo — Prepared for ${agent.name} by MarsevTech`;
  agent.siteTitle = `${agent.name} | Life Insurance & Tayyab Takaful Advisor (Concept Demo)`;
  agent.privacyNote =
    "Details you type into the forms stay in your browser and are only used to prepare a message that you choose to send yourself. This demo link records basic visit activity (such as pages viewed and time spent) so we know it reached you.";
  agent.demoNotice = {
    title: `Assalam-o-Alaikum ${first}, this demo was made for you`,
    text: `This is a preview of how your own advisor website could look, with your name on it. Everything else you see, such as contact details, photo and office information, is sample content for demonstration only. In the real website we add your actual details, more features and refined styling, and we can customise anything you like: sections, colours, content and more.`,
    button: "Show me my website",
  };
  return agent;
}
