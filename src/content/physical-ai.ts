/**
 * /physical-ai (English, Samuel, 30 Nov 2026: "the number one physical AI human force in the world, with a test market
 * for Japan and the US ... take a risk and push towards that direction"). The human force behind data centers and
 * robots: what we supply, how to order it today in each test market, and the Field Data pilot (technicians paid to
 * record their own work so machines can learn the trades). No statement may claim a client, recording, buyer or figure
 * we do not have; the pilot says plainly that no recording exists yet.
 */
import { JAPAN_SHORTLIST } from "./deal";
import { JP_FEES } from "./jp-platform";

export const PHYSICAL_AI = {
  metaTitle: "The human response to physical AI | Ittsui Works",
  metaDescription:
    "Physical AI is here. What do we do with the human capabilities that are left? Ittsui Works finds, checks and pays the people for the work that remains human: judgment on site, licensed responsibility, repair, teaching and trust, in the United States and Japan.",
  eyebrow: "PHYSICAL AI IS NOW · UNITED STATES AND JAPAN",
  // Samuel's question, 30 Nov 2026, grammar only: "what do we do left with humans capabilities".
  title: "What do we do with the human capabilities that are left?",
  answer: "Ittsui Works is the human response to physical AI.",
  intro:
    "Robots now carry, sort, weld and pick. What they cannot do is answer for the work: read a site no one has seen, decide, sign as a licensed professional, repair the machine when it fails, and teach it the next task. That work grows as the machines spread. Ittsui Works finds the people who do it, checks them on public registries, and puts them to work paid on results, starting in the United States and Japan.",
  cta: "Put human capability to work",
  // The working tool (30 Nov 2026): /human.
  check: "Check what remains human in your work",
  // 8 Dec 2026 (Samuel, founder-approved): one mission for the company, word for word; supersedes the 30 Nov line.
  mission: "Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.",
  facts: [
    { big: "542,000", text: "industrial robots installed in 2024; 4.66 million now at work, about a tenth of them in Japan and nearly as many in the US", source: "IFR, World Robotics 2025", href: "https://ifr.org/ifr-press-releases/news/global-robot-demand-in-factories-doubles-over-10-years" },
    { big: "1,000,000", text: "robots in Amazon's warehouses by July 2025; the millionth went to a fulfillment center in Japan", source: "TechCrunch", href: "https://techcrunch.com/2025/07/01/amazon-deploys-its-one-millionth-robot-releases-generative-ai-model" },
    { big: "+107%", text: "demand for robotics technicians in 2026: every machine needs people to install, repair and teach it", source: "Randstad", href: "https://www.randstad.com/press/2026/ai-cant-build-data-centers-global-demand-for-skilled-trades-soars-in-the-ai-era/" },
  ],
  human: {
    label: "What remains human",
    title: "Five capabilities machines do not replace. We organize them.",
    items: [
      { tag: "JUDGMENT", title: "The site no one has seen", text: "Every building, plant and ship is different. A person reads the unknown site and decides; a machine repeats what its data has seen." },
      { tag: "RESPONSIBILITY", title: "A licence is held by a person", text: "In Japan most electrical work may be done only by a licensed 電気工事士; in the US, by electricians licensed by their state. The law asks a person to answer for the work, and so does every client." },
      { tag: "REPAIR", title: "Keeping the machines running", text: "Robots, chillers and power systems fail. People commission, maintain and repair them: demand for robotics technicians is up 107% (Randstad, 2026)." },
      { tag: "TEACHING", title: "Machines learn from people", text: "Robots learn physical work from recordings of people doing it. Licensed technicians can be paid to teach them: the Field Data pilot below." },
      { tag: "TRUST", title: "Someone who answers", text: "A client trusts a person who shows up, explains and is accountable. Ittsui Works checks every person and company on public registries before any introduction." },
    ],
  },
  people: {
    label: "If your work is changing",
    title: "Your capability, valued. Start here.",
    items: [
      { title: "Check your work first", text: "Pick your trade and tasks: see in seconds what machines do, what they assist and what remains human. Free, nothing stored.", href: "/human", cta: "The Human Capability Check" },
      { title: "Technicians in the US", text: "Work that needs a licensed person: commercial HVAC, electrical, data center and marine. No fee to apply.", href: "/join", cta: "Apply as a technician" },
      { title: "Businesses in Japan", text: `Register your trades and licences for free. Pay ${JP_FEES.rate}% of what a client we introduced pays you (before tax), only once you are paid, on contracts signed within ${JP_FEES.months} months of the introduction.`, href: "/ja/contractors", cta: "協力会社として登録する" },
      { title: "Teach the machines", text: "Licensed US technicians: get paid to record your own work, with your consent for each task.", href: "#pilot", cta: "Join the Field Data pilot" },
    ],
  },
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
