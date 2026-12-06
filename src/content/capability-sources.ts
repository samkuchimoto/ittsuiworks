/**
 * The evidence behind each status of the capability map (/human), checked on official and maker pages on 6 Dec 2026.
 * One entry per task, keyed "trade.task". `null` = no direct source found: the page says "our reading".
 * `part` = the source supports the note only in part. Quotes are verbatim. Sites that refused automated reading
 * (iso.org, ecfr.gov, dco.uscg.mil, about.ups.com) were not used.
 */
export type Confidence = "high" | "medium" | "low";
export type Evidence = { title: string; url: string; quote: string; conf: Confidence; part?: true };

export const REVIEWED = "2026-12-06";

const e = (title: string, url: string, quote: string, conf: Confidence, part?: true): Evidence => (part ? { title, url, quote, conf, part } : { title, url, quote, conf });

const EIA_SENSORS = "https://www.eia.gov/analysis/studies/buildings/commercial/sensors/pdf/sensors_controls.pdf";
const STCW_2010 = "https://wwwcdn.imo.org/localresources/en/OurWork/HumanElement/Documents/34.pdf";
const LOCUS = "https://locusrobotics.com/resources/blog/warehouse-role-managing-robots/";
const ANZEN = "https://laws.e-gov.go.jp/law/347M50002000032";

export const EVIDENCE: Record<string, Evidence | null> = {
  "electrician.layout": e("Dusty Robotics", "https://www.dustyrobotics.com/", "Print digital models directly on the jobsite floor.", "medium"),
  "electrician.install": null,
  "electrician.terminate": e("電気工事士法 第3条（e-Gov）", "https://laws.e-gov.go.jp/law/335AC0000000139", "第一種電気工事士免状の交付を受けている者…でなければ、", "high"),
  "electrician.fault": e("OSHA 29 CFR 1910.333(c)(2)", "https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.333", "Only qualified persons may work on electric circuit parts or equipment that have not been deenergized", "high"),
  "electrician.metering": e("EIA, smart meters FAQ", "https://www.eia.gov/tools/faqs/faq.php?id=108&t=3", "In 2022, U.S. electric utilities had about 119 million advanced (smart) metering infrastructure (AMI) installations", "high"),
  "electrician.thermal": e("Boston Dynamics, Spot thermal inspection", "https://bostondynamics.com/solutions/inspection/thermal/", "Thermal images collected by Spot offer pixel-level temperature data of pumps, motors, and electrical equipment.", "medium"),
  "electrician.commission": e("電気事業法 第43条（e-Gov）", "https://laws.e-gov.go.jp/law/339AC0000000170", "主任技術者免状の交付を受けている者のうちから、主任技術者を選任しなければならない。", "high"),

  "hvac.monitor": e("EIA / Leidos, commercial building sensors and controls (2020)", EIA_SENSORS, "can monitor and regulate the operation of potentially all building equipment and systems in a coordinated fashion based on established setpoints", "medium"),
  "hvac.optimize": e("BrainBox AI newsroom, Trane acquisition", "https://brainboxai.com/en/newsroom/trane-technologies-to-acquire-brainbox-ai", "is deployed across more than 14,000 commercial buildings globally", "medium"),
  "hvac.diagnose": e("EIA / Leidos, commercial building sensors and controls (2020)", EIA_SENSORS, "AFDD systems identify issues with specific system, equipment, and device performance in a building and send automated alerts", "medium"),
  "hvac.refrigerant": e("EPA Section 608 technician certification", "https://www.epa.gov/section608/section-608-technician-certification-0", "technicians who maintain, service, repair, or dispose of equipment that could release ozone depleting refrigerants into the atmosphere must be certified.", "high"),
  "hvac.install": e("OSHA 29 CFR 1926.1425(c)(3)", "https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1425", "The materials must be rigged by a qualified rigger.", "medium", true),
  "hvac.liquid": e("Uptime Institute, Cooling Systems Survey 2024", "https://datacenter.uptimeinstitute.com/rs/711-RIA-145/images/2024.Cooling.Survey.Report.pdf", "A total of 22% of respondents report their organization is making some use of DLC in their facilities.", "medium", true),
  "hvac.ducts": e("Robotics Design, ANATROLLER ARI-100", "https://www.roboticsdesign.qc.ca/products/mobile-robots/anatroller-ari-100/", "The ANATROLLER™ ARI-100 is a professional duct cleaning and inspection robot.", "medium"),

  "datacenter.dcim": e("Schneider Electric, EcoStruxure IT", "https://www.se.com/us/en/work/software/data-center-infrastructure-management-dcim/monitoring-and-management/", "EcoStruxure IT monitors power systems, cooling equipment, connected IT devices", "high"),
  "datacenter.cooling": e("Google DeepMind, AI for data centre cooling", "https://deepmind.google/discover/blog/safety-first-ai-for-autonomous-data-centre-cooling-and-industrial-control/", "our AI system is directly controlling data centre cooling … while remaining under the expert supervision of our data centre operators", "medium"),
  "datacenter.swap": e("Alibaba Cloud blog, Double 11 data centers (2020)", "https://www.alibabacloud.com/blog/alibaba-cloud-enables-five-super-data-centers-to-support-double-11_596951", "The second-generation Tianxun can work without human intervention and automatically replace any faulty hard disks.", "medium"),
  "datacenter.rack": null,
  "datacenter.emergency": e("Uptime Institute, Operational Sustainability", "https://uptimeinstitute.com/tier-certification/operations", "Assessment of staff training plans around methods of procedure (MOPs)… including standard operating procedures (SOPs) and emergency operations procedures (EOPs)", "medium", true),
  "datacenter.mop": e("Uptime Institute Journal, a good method of procedure", "https://journal.uptimeinstitute.com/the-making-of-a-good-method-of-procedure/", "a step-by-step sequence of actions to be executed by maintenance/operations technicians", "medium", true),
  "datacenter.patrol": e("Knightscope", "https://www.knightscope.com/", "Patrolling 24/7. Deployed nationwide.", "medium"),

  "robotics.predict": e("FANUC America, Zero Down Time", "https://www.fanucamerica.com/products/software/robot/zero-down-time-zdt", "Looks for abnormalities in mechanical health, such as reducers, or servo motors", "high"),
  "robotics.mech": null,
  "robotics.teach": e("労働安全衛生規則 第36条第31号（e-Gov）", ANZEN, "マニプレータの動作の順序、位置若しくは速度の設定、変更若しくは確認", "medium"),
  "robotics.safety": e("労働安全衛生規則 第36条（e-Gov）", ANZEN, "法第五十九条第三項の厚生労働省令で定める危険又は有害な業務は、次のとおりとする。", "high", true),
  "robotics.commission": null,
  "robotics.fleet": e("Locus Robotics, managing robots", LOCUS, "orchestrated by the LocusONE platform", "high"),

  "warehouse.move": e("About Amazon, robots in fulfillment centers", "https://www.aboutamazon.com/news/operations/amazon-robotics-robots-fulfillment-center", "Amazon has developed, produced, and deployed more than 1 million robots across its operations network.", "high"),
  "warehouse.sort": e("UPS 4Q24 earnings deck", "https://investors.ups.com/_assets/_d9334e3d5754604f66247764f0fc10e0/ups/db/1111/10896/file/UPS+4Q24+Earnings+Webcast+Deck.pdf", "~63% of our U.S. volume flows through automated facilities in 4Q24", "high"),
  "warehouse.pick": e("About Amazon, Vulcan", "https://aboutamazon.com/news/operations/amazon-vulcan-robot-pick-stow-touch", "pick and stow approximately 75% of all various types of items", "high"),
  "warehouse.trucks": e("Boston Dynamics, DHL to deploy 1,000 more robots", "https://bostondynamics.com/news/dhl-signs-mou-for-additional-1000-robot-deployment/", "initially deployed by DHL to automate container unloading", "medium", true),
  "warehouse.exceptions": e("Locus Robotics, managing robots", LOCUS, "creating roles centered on oversight, coordination, and exception management", "medium"),
  "warehouse.keep": e("About Amazon, the millionth robot", "https://www.aboutamazon.com/news/operations/amazon-million-robots-ai-foundation-model", "advanced robotics require 30% more employees in reliability, maintenance, and engineering roles.", "high"),

  "facility.orders": e("IBM, what is a work order", "https://www.ibm.com/think/topics/work-order", "the job is automatically assigned to a technician.", "medium"),
  "facility.floors": e("Brain Corp", "https://www.braincorp.com/", "Powering the world's largest fleet of autonomous floor care scrubbers and vacuums", "high"),
  "facility.roof": e("Skydio, aerial robotics for inspections", "https://www.skydio.com/blog/how-aerial-robotics-are-revolutionizing-asset-inspections-key-factors-to-consider", "can quickly and thoroughly inspect entire building facades", "medium"),
  "facility.fix": null,
  "facility.tenants": null,
  "facility.licensed": e("ボイラー及び圧力容器安全規則 第23条（e-Gov）", "https://laws.e-gov.go.jp/law/347M50002000033", "ボイラー技士免許を受けた者…でなければ、当該業務につかせてはならない。", "high"),

  "marine.monitor": e("IMO, STCW 2010 Manila amendments, A-III/1", STCW_2010, "officer in charge of an engineering watch in a manned engine-room or as designated duty engineer in a periodically unmanned engine-room", "high"),
  "marine.hull": e("DNV, remote in-water surveys by ROV (2020)", "https://www.dnv.com/news/2020/dnv-gl-s-remote-in-water-ship-surveys-using-rov-mark-a-world-first-184199/", "In-water bottom surveys using ROVs have now been carried out on three separate Wilson ASA-managed vessels", "medium"),
  "marine.overhaul": null,
  "marine.emergency": null,
  "marine.watch": e("IMO, the STCW Convention", "https://www.imo.org/en/ourwork/humanelement/pages/stcw-conv-link.aspx", "The Convention prescribes minimum standards relating to training, certification and watchkeeping for seafarers", "high"),
  "marine.train": e("IMO, STCW 2010 Manila amendments, A-III/1", STCW_2010, "is closely supervised and monitored by a qualified and certificated engineer officer aboard the ships", "high"),
};
