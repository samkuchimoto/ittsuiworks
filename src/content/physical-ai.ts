/**
 * /physical-ai (English, Samuel, 30 Nov 2026: "the number one physical AI human force in the world, with a test market
 * for Japan and the US ... take a risk and push towards that direction"). The human force behind data centers and
 * robots: what we supply, how to order it today in each test market, and the Field Data pilot (technicians paid to
 * record their own work so machines can learn the trades). No statement may claim a client, recording, buyer or figure
 * we do not have; the pilot says plainly that no recording exists yet.
 */
import { JAPAN_SHORTLIST } from "./deal";

export const PHYSICAL_AI = {
  metaTitle: "The human force of physical AI | Ittsui Works",
  metaDescription:
    "Electricians, cooling and critical-facility technicians, robotics technicians and licensed trade partners for data centers, robots and AI infrastructure, in the United States and Japan. Paid on results. New: the Field Data pilot.",
  eyebrow: "ITTSUI WORKS · UNITED STATES AND JAPAN",
  title: "The human force of physical AI.",
  intro:
    "AI now runs out of hands before it runs out of chips. Data centers need electricians and cooling technicians. Robots need people to install, commission and repair them. And the machines still have to learn the trades from someone. Ittsui Works supplies that human force, checked on public registries and paid on results, starting in the United States and Japan.",
  cta: "Put the force to work",
  mission: "Our mission: to become the number one physical AI human force in the world. Test markets: the United States and Japan.",
  facts: [
    { big: "140,000", text: "more electricians, HVAC pipefitters, welders and construction workers the US needs for AI infrastructure by 2030", source: "CSIS", href: "https://www.csis.org/analysis/can-united-states-meet-skilled-trade-labor-demand-through-2030" },
    { big: "+107%", text: "demand for robotics technicians in 2026, and +67% for HVAC engineers", source: "Randstad", href: "https://www.randstad.com/press/2026/ai-cant-build-data-centers-global-demand-for-skilled-trades-soars-in-the-ai-era/" },
    { big: "1 by 1", text: "is how robot training data is made: each demonstration of physical work is done and recorded by a person, and robot makers now pay for it", source: "MIT Technology Review", href: "https://www.technologyreview.com/2026/04/01/1134863/" },
  ],
  force: {
    label: "The force",
    title: "Four kinds of work. One standard: checked, then paid on results.",
    items: [
      { tag: "BUILD", title: "Power and cooling for AI", text: "Commercial and industrial electricians, chiller and liquid-cooling specialists, and licensed electrical and mechanical contractors for data centers and AI factories." },
      { tag: "RUN", title: "Critical facilities, around the clock", text: "Technicians who keep data halls, substations and cooling plants running after the build, on shifts, under the client's procedures." },
      { tag: "ROBOTS", title: "Install, commission, maintain", text: "Robotics and automation technicians for industrial robots, warehouse automation and the electrical and mechanical work around them." },
      { tag: "TEACH · PILOT", title: "Teach the machines", text: "Licensed technicians recording their own real work, with consent and pay, so robots can learn the trades. New: see the Field Data pilot below." },
    ],
  },
  order: {
    label: "Order today",
    title: "Four ways to put the force to work now.",
    items: [
      { market: "United States", title: "Hire a technician", price: "25%", unit: "of first-year base pay, only if you hire", href: "/deal#order", cta: "Place an Order" },
      { market: "United States", title: "Source a project", price: "$0", unit: "for owners and GCs; licensed partners pay 8% to 12% on paid milestones", href: "/deal#order", cta: "Place an Order" },
      { market: "Japan, from abroad", title: "Japanese contractors", price: `US$${JAPAN_SHORTLIST.usd.toLocaleString("en-US")}`, unit: `flat, only on delivery of ${JAPAN_SHORTLIST.companies} checked companies`, href: "/japan#order", cta: "Order in English" },
      { market: "Japan, in Japanese", title: "案件のご相談", price: "0円", unit: "for clients in Japan; businesses pay only when paid", href: "/ja/consult", cta: "日本語で相談する" },
    ],
  },
  pilot: {
    label: "New · the Field Data pilot",
    title: "Technicians teach the machines, and share in what they teach.",
    intro:
      "Robots learn physical work from recordings of people doing it, and robot makers already pay for those recordings. Most of that data comes from simple chores. Licensed trade work (electrical, cooling, data center and robot maintenance) is the data they lack, and the people who can make it are the people we work with.",
    companies: {
      title: "Robot makers, AI labs, integrators",
      points: ["Recorded demonstrations of real trade tasks by licensed US technicians", "Each task priced in writing before anything is recorded", "You pay only for the recordings you accept", "Consent records for every recording"],
    },
    technicians: {
      title: "Licensed technicians in the US",
      points: ["Paid for every accepted recording of your own work", "A share of what your recordings earn, agreed in writing before you record", "Nothing recorded or shared without your consent for that task", "You can withdraw at any time"],
    },
    honest: "This is a pilot. No recording has been made and no buyer has signed yet. The first paid tasks go to the first companies and technicians who join.",
  },
  form: {
    title: "Join or order",
    intro: "Takes a minute. A person reads every request and answers within 3 business days.",
    sideLabel: "I am",
    sides: { company: "A company (robots, AI, data centers, integration)", technician: "A licensed technician in the US (Field Data pilot)" },
    needs: {
      robots: "Robot installation, commissioning or maintenance",
      datacenter: "Data center power, cooling or critical facilities",
      data: "Field Data pilot: recorded trade demonstrations",
      other: "Something else in physical AI",
    },
    consentCompany: "I may request this for my company. Ittsui Works may contact me about it. Nothing is charged before a written agreement.",
    consentTechnician:
      "I agree that Ittsui Works may contact me about the paid Field Data pilot. Nothing is recorded or shared without my separate written consent for each task, and I can withdraw at any time.",
    submit: "Send",
    done: "Received. A person answers within 3 business days. Nothing is charged and nothing is recorded before a written agreement.",
  },
} as const;
