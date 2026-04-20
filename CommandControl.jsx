import { useState, useEffect, useCallback, useRef } from "react";

// ─── DISCIPLINE COLOR SYSTEM ───────────────────────────────────────────────────
const D = {
  blue:  { bg:"#E6F1FB", bdr:"#185FA5", txt:"#0C447C", label:"LAW ENFORCEMENT" },
  red:   { bg:"#FCEBEB", bdr:"#A32D2D", txt:"#791F1F", label:"FIRE / EMS" },
  joint: { bg:"#EEEDFE", bdr:"#534AB7", txt:"#26215C", label:"JOINT LE / FIRE-EMS" },
  grey:  { bg:"#F1EFE8", bdr:"#5F5E5A", txt:"#2C2C2A", label:"LOGISTICS / SUPPORT" },
  amber: { bg:"#FAEEDA", bdr:"#854F0B", txt:"#412402", label:"FACILITY" },
};

// ─── AAI ROLE DATA (verbatim from HTRM SOG) ────────────────────────────────────
const AAI = {
  LAW_OPS: { title:"LAW OPS", color:"blue", location:"ICP", reportsTo:"INCIDENT COMMANDER",
    note:"Acts as Incident Commander until relieved. Generally the 5th arriving officer (preferably a supervisor).",
    duties:["Responsible for all law enforcement operations","Acts as Incident Commander until relieved of those duties","Use the High Threat Response Model Checklist as a guide for conducting operations","Coordinates with outside agency resources and assistance","Verifies location of assailant(s) and supports interior LE operations (INTERIOR) to neutralize the threat","Requests 'LINK UP' with Fire/EMS as soon as possible once ICP is established and no known threats exist at ICP","Upon Fire arrival: provide LCAN Report — L: Location, C: Conditions, A: Actions, N: Needs","Shall remain at the ICP location"] },
  LAW_AIDE: { title:"LAW AIDE", color:"blue", location:"ICP", reportsTo:"LAW OPS",
    duties:["Assist LAW OPS conducting the High Threat Response Model Checklist","Responsible for recording and managing information on the HTRM Command Board","Monitor all radio traffic for LAW OPS","Act as an assistant for LAW OPS in any capacity required"] },
  INTERIOR: { title:"INTERIOR", color:"blue", location:"Mobile", reportsTo:"LAW OPS",
    note:"First arriving LE Supervisor or senior officer establishes as INTERIOR.",
    duties:["Neutralize/contain assailant(s)","Advise LAW OPS when no more personnel or resources are required inside the crisis area","Provide casualty count and location(s)","If no active threat or driving force: begin trauma management (TECC)","Establish Casualty Collection Point(s) (CCP) on the inside of the crisis area","Notify RECON of CCP location(s)","Provide LAW OPS with regular updates on the Hot and Warm Zones","Coordinate with PERIMETER to ensure containment of the crisis area","Assist in civilian evacuation of the crisis area","Coordinate with all resources entering the crisis area","Maintain accountability and status of all assigned personnel","Record and report cleared areas of crisis area to LAW OPS","Integrate with RECON to ensure proper reporting of number and location of casualties","Assign Hall/Floor Bosses to assist in management of interior units if needed","Integrate Tactical Team/SWAT into interior clearance (upon arrival)","Once assailant(s) neutralized/contained or unknown — conduct initial clearing of the crisis area"] },
  PERIMETER: { title:"PERIMETER", color:"blue", location:"Mobile or ICP", reportsTo:"LAW OPS",
    duties:["Coordinate with INTERIOR to ensure proper containment of the crisis area","Consider an inner and outer perimeter","Prioritize containment of the Hot Zone then containment of the Warm Zone","Size and location of perimeter is dependent on the situation and location of the crisis area","Ensure assailant(s) does not escape the perimeter","Ensure only approved assets are allowed to enter the crisis area","Assist in civilian evacuation of the crisis area","Contain and control crime scene if possible","Maintain accountability and status of all assigned personnel","Request additional units from LAW OPS or LAW STAGING if established","Update ICP with perimeter status as needed"] },
  PROTECTION: { title:"PROTECTION", color:"joint", location:"RTF Rally Point", reportsTo:"LAW OPS",
    note:"Protection Group Supervisor — LE officer assigned by LAW OPS. Works in conjunction with RESCUE.",
    duties:["Report to RTF Rally Point and meet RESCUE","Establish manpower pool as soon as possible — ensure RECON SECURITY is assigned, minimum 4 LEOs to start","Organize, deploy, and track all RTF elements","Assign 2 LEOs to each RTF, paired with minimum of 2 FIRE/EMS","Senior LEO monitors initial dispatch talk group; Junior LEO monitors RTF talk group","Ensure all RTF elements receive pre-deployment briefs and are properly equipped","Assist RESCUE in tracking the status of all RTF elements","Provide security for the RTF Rally Point (RP)","Receive status updates from all RTF elements","Update ICP with RTF status as needed"] },
  RECON_SECURITY: { title:"RECON SECURITY", color:"joint", location:"RTF RP then Mobile", reportsTo:"RECON",
    note:"Single LEO appointed by LAW OPS or INTERIOR, preferably a senior officer.",
    duties:["Provide security (lethal cover) for RECON as they move in and around the crisis area","DO NOT leave RECON for any reason unless specifically instructed by PROTECTION","Ensure RECON does not enter the Hot Zone","Coordinate with PROTECTION as needed"] },
  LAW_STAGING: { title:"LAW STAGING", color:"blue", location:"LAW Staging Area", reportsTo:"LAW OPS",
    note:"Default co-located with FIRE Staging Area.",
    duties:["Organize, deploy, and track all elements assigned to the staging area","Ensure DISPATCH is providing regular announcements for incoming units","Organize LE assets by agency and capability; physically line them up for quick deployment","Assign a representative for every agency to act as single point of contact if possible","Ensure arriving investigators from outside jurisdictions receive contact info for INVESTIGATIONS","Request DISPATCH send 3 tow trucks to the LAW Staging Area","Deploy LE assets as requested using ABCDE brief: A–Assignment, B–Boss, C–Communications, D–Destination, E–Equipment needed","Law Enforcement Par Level — 6 officers minimum","Tow Truck Par Level — 1 tow truck (flatbed) minimum"] },
  TRAFFIC: { title:"TRAFFIC", color:"blue", location:"Mobile or ICP", reportsTo:"LAW OPS",
    duties:["Organize, deploy, and track all TRAFFIC elements","Maintain public safety access in and out of the incident location","Once LAW Staging Area established, direct responding officers to LAW STAGING unless already assigned","Establish medical evacuation routes and ensure they are kept clear","Identify and clear travel routes between MCMAP Green Zone and Reunification Area","Coordinate routes in and out of incident location with LAW OPS","Ensure medical evacuation routes are clear of traffic and pedestrian traffic at all times"] },
  TAC_OPS: { title:"TAC OPS", color:"blue", location:"ICP", reportsTo:"LAW OPS",
    duties:["Coordinate and synchronize all operations and logistics of law enforcement tactical teams","Assign one representative from each responding tactical team to serve as liaison","Assign each tactical team their own radio system from available Hamilton County talk groups","Coordinate medical operations in the Hot Zone with FIRE OPS and RESCUE","Coordinate all secondary clearing of buildings or areas with LAW OPS"] },
  MCMAP: { title:"MCMAP", color:"blue", location:"Mobile or ICP", reportsTo:"LAW OPS",
    duties:["Maintain accountability and status of all assigned personnel","Update the MCMAP section of the Command Board","Identify and report MCMAP location to ICP","Assign key MCMAP responsibilities","Update ICP with MCMAP status as needed","Ensure personnel in MCMAP process received any needed medical care after processing through Green Area","Request additional units from LAW OPS or LAW STAGING if established"] },
  INVESTIGATIONS: { title:"INVESTIGATIONS", color:"blue", location:"Mobile or ICP", reportsTo:"LAW OPS",
    duties:["Coordinate and synchronize all investigation and crime scene processing operations","Integrate and synchronize federal investigation assets (FBI, ATF, HSI, etc.)","Assign one representative from each responding federal agency to serve as liaison","Assign at least one detective to LAW STAGING to assist with arriving outside investigators","Assign at least one detective to MCMAP","Assign at least one detective to LAW REUNIFICATION","Assign at least one detective to securing the suspect(s) if in custody","Assign at least one detective from the jurisdictional area of each trauma hospital to receive victims"] },
  INTEL: { title:"INTEL", color:"blue", location:"Mobile or ICP", reportsTo:"INVESTIGATIONS",
    duties:["Provide near real-time information via available remote-access video surveillance footage","Collect and vet all known suspect descriptions; ensure LAW OPS, MCMAP, and LAW REUNIFICATION have descriptions","Assist in efforts to identify the suspect: personal info, vehicle info, residence, employment, next of kin, associates","View video footage for additional information on suspect(s) actions before and after incident","Monitor social media platforms for information of value","Assist in obtaining additional information for follow-on operations by TAC OPS or INVESTIGATIONS"] },
  AIR_OPS: { title:"AIR OPS", color:"blue", location:"Mobile", reportsTo:"LAW OPS",
    duties:["Responsible for managing all air operations","Coordinate with LAW OPS to provide aerial surveillance in support of current operations","If aerial surveillance not needed by LAW OPS: coordinate with INVESTIGATIONS if footage is required","Coordinate with additional air support elements (surveillance, medical, logistical) as needed","Airspace deconfliction for all rotary-wing (including UAV) and fixed-wing aircraft","Identify an airbase or heliports as needed"] },
  LAW_REUNIFICATION: { title:"LAW REUNIFICATION", color:"blue", location:"Reunification ICP", reportsTo:"REUNIFICATION COMMANDER",
    duties:["Coordinate all LE operations at the Reunification site with the REUNIFICATION COMMANDER","Integrate with school administration and SROs if incident occurs at a school","Assist with coordinating Reunification and Security efforts at Reunification site","Coordinate arrival of victims/survivors at the Reunification site with MCMAP and TRANSPORTATION","Assist in obtaining accountability of personnel at the Reunification site","Ensure contact information is obtained for all victims/survivors at the Reunification site"] },
  LAW_PIO: { title:"LAW PIO", color:"blue", location:"Mobile or Joint Information Center (JIC)", reportsTo:"INCIDENT COMMANDER",
    duties:["Establish media staging area","Establish and lead the Joint Information Center (JIC)","Coordinate all information and press releases amongst all PIOs at the JIC","Ensure coordination with LAW OPS, REUNIFICATION COMMANDER, and INCIDENT COMMANDER prior to any releases","Issue releases in accordance with the 'Don't Name Them' campaign","Obtain reunification site and reporting information from REUNIFICATION COMMANDER or LAW REUNIFICATION"] },
  LOGISTICS: { title:"LOGISTICS", color:"grey", location:"ICP", reportsTo:"LAW OPS",
    duties:["Track, supply, order, and receive every item required to respond to a high threat incident","Identify resources needed to sustain long duration operations (water, food, shelter)","Procure necessary resources based on inclement weather","Identify public works resources needed and assign PUBLIC WORKS Group Supervisor","Identify any transportation resources needed and assign TRANSPORTATION Group Supervisor"] },
  SUPPORT: { title:"SUPPORT", color:"grey", location:"Mobile or ICP", reportsTo:"LOGISTICS",
    duties:["Oversees the ordering and tracking of incident-related resources and supplies","Oversees the setup, maintenance, and demobilization of all incident facilities","Manages support of out-of-service resources; transportation of personnel, supplies, food and equipment; fueling, service, maintenance and repair","Coordinates movement of personnel from crisis area/MCMAP Clean Area to the Reunification Site with TRANSPORTATION","Coordinates the implementation of mutual aid agreements with other sources as necessary"] },
  SERVICE: { title:"SERVICE", color:"grey", location:"Mobile or ICP", reportsTo:"LOGISTICS",
    duties:["Oversees the feeding of response personnel through use of field kitchens, contracted catering, food donations, and other available resources","Coordinates RED CROSS and HEALTH DEPT operations with LOGISTICS","Establishes a collection point for food donations in coordination with HEALTH DEPT"] },
  FIRE_OPS: { title:"FIRE OPS", color:"red", location:"ICP", reportsTo:"UNIFIED COMMAND",
    note:"1st Battalion Chief assumes FIRE OPS after LINK UP briefing from LAW OPS.",
    duties:["1st Battalion Chief immediately proceeds to ICP upon LINK UP request","Obtains LCAN report from LAW OPS (Location/Conditions/Actions/Needs)","Assumes responsibility of FIRE OPS and enters unified command with LAW OPS","The 2nd Battalion Chief, EDO and 1st suppression apparatus immediately proceed to the crisis area","Directs fire apparatus deployment and assignment","Fire apparatus shall remain in staging until requested to incident scene by FIRE OPS","When directed to incident scene: suppression apparatus placed in 'blocking' formation between building/threat and exterior treatment area","Medic Ambulances should NOT be included in blocking formation — positioned for quick ingress/egress"] },
  FIRE_AIDE: { title:"FIRE AIDE", color:"red", location:"ICP", reportsTo:"FIRE OPS",
    note:"Filled by a firefighter on the 1st arriving apparatus (backstep FF moves to ICP).",
    duties:["Assists in establishing and setting up the ICP","Assists with accountability of personnel and other ICP functions to support FIRE OPS","Enhances safety of rescue teams; ensures radio traffic is heard and needs are met","Responsible for maintaining the HTRM command board","Assists unified command in other tasks as needed"] },
  RESCUE: { title:"RESCUE + AIDE", color:"red", location:"RTF Rally Point", reportsTo:"FIRE OPS",
    note:"1st arriving suppression OIC fills RESCUE. 1st arriving engineer fills RESCUE AIDE.",
    duties:["When requested to LINK UP: proceed immediately to the crisis area with RECON and MEDICAL","Obtain Situation Status Report from FIRE OPS — understand location of Hot, Warm, and Cold Zones","Discuss with MEDICAL the best patient access point; obtain a Battle Board from BAT or EDO vehicle","Organize fire personnel into groups of 2 at the RTF Rally Point","Responsible for organization, deployment, and accountability of all rescue group personnel in conjunction with PROTECTION","Conduct face-to-face with PROTECTION as soon as possible to begin assembling RTF personnel","Establish communication with RECON and determine the deployment plan for RTFs","Establish and clearly identify the RTF Rally Point","A minimum of 4 RTFs utilized during any incident (2 forward, 2 in reserve)","RESCUE AIDE: maintains accountability of RTF personnel using the accountability worksheet; coordinates RTF movement and patient extraction"] },
  RECON: { title:"RECON", color:"red", location:"Mobile (Crisis Area)", reportsTo:"FIRE OPS",
    note:"2nd Battalion Chief assigned as RECON.",
    duties:["Upon LINK UP information: proceed to the crisis area","Immediately pair with a single LEO to provide force protection (RECON SECURITY)","Navigate to the assigned PF talk group for RTF communications","Enter the defined protected corridor to quickly identify resources needed to support interior operations","Work with interior LE Group Supervisor INTERIOR to support the operation as needed","Be prepared to enter just inside the crisis area to rendezvous with INTERIOR if needed","2 RTFs will automatically be sent to the crisis area; RECON determines need for additional resources","Coordinate RTF actions in order: 1st — Treatment of all casualties, 2nd — Collection, 3rd — Evacuation","Coordinate with RESCUE regarding entry points, exit points, and location of casualty collection points"] },
  RTF_MEMBERS: { title:"RTF MEMBERS (LEOs)", color:"joint", location:"RTF RP then Mobile", reportsTo:"PROTECTION",
    note:"Each RTF = minimum 2 LEOs (Force Protection Group) + minimum 2 Fire/EMS (Rescue Group).",
    duties:["Prior to RTF RP: ensure ballistic equipment (plate carriers and helmets), patrol rifle or lethal shotgun with additional rounds, Go Bag and IFAK","Pair into teams at RTF RP; link up with two (2) or more Firefighters","Senior LEO sets radio to Initial Dispatch Talk Group; Junior LEO sets radio to RTF Talk Group; Both Firefighters on RTF Talk Group","Receive briefing from RESCUE and PROTECTION prior to deployment into the Warm Zone","Coordinate with RESCUE for movement inside the Warm Zone","LEOs DO NOT leave their assigned team unless specifically instructed by PROTECTION (and only at RTF RP, not once deployed)","Patient treatment: mark treated patients with orange slap band (treated, requires extraction only)","Patients declared dead: marked with black and white slap band, left in place","If weapon found on a patient: clearly identify it so Force Protection can address it","Extract patients to exterior for handoff to triage/treatment group personnel or CCP","RTF Benchmarks: 'Rescue, RTF Green. Requesting entry to door #1' / '7 victims located in room 218' / 'Exited door #1 with 4 patients' / 'Restocked and available'"] },
  MEDICAL: { title:"MEDICAL", color:"red", location:"Incident Scene", reportsTo:"FIRE OPS",
    note:"EMS Duty Officer (EDO) assumes MEDICAL upon arrival.",
    duties:["Assume/establish MEDICAL group upon arrival","Coordinate, direct, and manage all MEDICAL group operations","Predict resource needs and request through FIRE OPS","Confirm establishment of all MEDICAL group positions: TRIAGE, TREATMENT, TRANSPORT, STAGING","Discuss with RESCUE the best patient access point","Report and provide frequent updates to FIRE OPS","Arriving medic (ambulance) companies should remain unassigned when possible and available for transport","Note: C971 (EMS Captain) can assume MEDICAL allowing shift EDO to serve as alternate RECON unit"] },
  FIRE_STAGING: { title:"FIRE STAGING", color:"red", location:"Staging Area", reportsTo:"FIRE OPS",
    note:"OIC of the 9th arriving suppression company. Remaining personnel report to MEDICAL.",
    duties:["Remain at the staging location and establish FIRE STAGING","Remaining personnel assigned to the apparatus report to MEDICAL for assignment","Set radio to the assigned talk group to receive requests from FIRE OPS or TRANSPORT","Keep a minimum of 3 suppression apparatus and 2 medic/ambulances in staging at all times","Request additional resources through FIRE OPS","All Working Incident apparatus report to staging unless otherwise directed by FIRE OPS"] },
  TRIAGE: { title:"TRIAGE", color:"red", location:"Incident Scene", reportsTo:"MEDICAL",
    note:"4th arriving suppression company — OIC establishes TRIAGE.",
    duties:["If Ten Second Triage (TST) not yet completed: appoint triage teams to perform TST","Continually triage patients using the Ten Second Triage algorithm","Coordinate the transfer of patients to the TREATMENT AREA","Move all patients to the TREATMENT AREA in order of priority (red then yellow)","Have GREEN patients walk to a designated collection point","Leave all BLACK tagged patients unless remains interfere with ability to reach survivors","Notify MEDICAL if black tags are issued","Establish controlled pathway from incident site to treatment area","Request personnel from MEDICAL"] },
  TREATMENT: { title:"TREATMENT", color:"red", location:"Incident Scene", reportsTo:"MEDICAL",
    note:"5th arriving suppression company — OIC establishes TREATMENT.",
    duties:["Establish TREATMENT Area","Re-triage continuously","Appoint Red, Yellow, and Green Care group leaders if needed","Determine most appropriate order of transport","Identify areas for each triage category using colored tarps, flags, tape, etc.","Isolate emotionally disturbed patients (consider Law Enforcement)","Have green patients ('Walking Wounded') walk to Collection point","Request and assign needed personnel to treatment area","Consider establishing special teams (IV teams, bandaging teams, etc.)","Maintain contact with MEDICAL and assist in moving patients to the transportation area"] },
  TRANSPORT: { title:"TRANSPORT + AIDE", color:"red", location:"Incident Scene — Patient Egress Point", reportsTo:"MEDICAL",
    note:"6th arriving suppression company — OIC establishes TRANSPORT; Engineer becomes TRANSPORT AIDE.",
    duties:["All backstep FFs report to MEDICAL as manpower","Locate at assigned patient egress point in the TRANSPORT area","Contact MESH on OPS 320 for bed count","Communicate with STAGING on specified OPS talkgroup","Communicate transport unit destination and ETA to hospital with MESH","Request transporting EMS units by type and quantity from STAGING as necessary","Maintain Transport Log","Document patient transport information on triage tag and collect tag stubs","Ensure prior to unit departure: Unit Transporting, Destination Hospital, Patient Tag Number, Classification (Red/Yellow/Green), Patient sex/age/nature of injuries"] },
};

// ─── MCI ROLE DATA (verbatim from MCI Field Guide v2.1) ────────────────────────
const MCI = {
  COMMAND: { title:"COMMAND (1st Arriving)", color:"red", location:"Scene", reportsTo:"—",
    note:"1st arriving OIC establishes COMMAND and assumes MEDICAL until relieved. Upon arrival, 1st BAT assumes/establishes COMMAND. EDO assumes/establishes MEDICAL.",
    duties:["Establish COMMAND","Establish MEDICAL if EDO not on scene","Determine need for additional resources / declaration of MCI level","Level I = patients exceed on-scene resources, not > 15 patients","Level II = 16–25 patients","Level III = > 25 patients","Consider upgrading when on-scene resources are taxed regardless of patient count","Rescue and remove / evacuate endangered victims","Control and neutralize hazards, stabilize incident","Reaffirm/Assign roles: MEDICAL, TRANSPORT, TRIAGE, TREATMENT, STAGING"] },
  OPERATIONS: { title:"OPERATIONS (2nd BAT)", color:"red", location:"Scene", reportsTo:"COMMAND",
    duties:["Establish OPERATIONS","Coordinate, direct and manage all OPERATIONS tasks","Ensure resource needs are met","Confirm establishment of MEDICAL group positions: TRIAGE, TREATMENT, STAGING, TRANSPORT","Report and provide frequent updates to COMMAND","Note: The Operations role may be assumed by the Incident Commander on small incidents"] },
  MCI_MEDICAL: { title:"MEDICAL (EDO)", color:"red", location:"Scene", reportsTo:"OPERATIONS",
    duties:["Assume/Establish COMMAND if Battalion not on scene","Assume/Establish MEDICAL group","Coordinate, direct and manage all MEDICAL group operations","Predict resource needs and request through OPERATIONS","Confirm establishment of MEDICAL group positions: TRIAGE, TREATMENT, STAGING, TRANSPORT","Report and provide frequent updates to OPERATIONS","Note: The Medical role may be assumed by the Incident Commander on small incidents"] },
  MCI_TRIAGE: { title:"TRIAGE (2nd Company)", color:"red", location:"Scene", reportsTo:"MEDICAL",
    duties:["If Ten Second Triage (TST) not yet completed by first arriving crews: appoint triage teams to perform TST using triage tools and colors","Continually triage patients using the Ten Second Triage algorithm","Coordinate the transfer of patients to the TREATMENT AREA","Move all patients to TREATMENT AREA in order of priority (red then yellow)","Have GREEN patients walk to a designated collection point","Leave all BLACK tagged patients unless remains interfere with ability to reach survivors","Notify MEDICAL if black tags are issued (Operations/Command if MEDICAL not established)","If danger exists: ensure all patients are moved out of INCIDENT AREA before establishing TRIAGE","Establish controlled pathway from incident site to treatment area","Direct walking wounded to designated collection point"] },
  MCI_TREATMENT: { title:"TREATMENT (3rd Company)", color:"red", location:"Scene", reportsTo:"MEDICAL",
    duties:["Establish TREATMENT Area","Re-triage continuously","Appoint Red, Yellow and Green Care group leaders if needed","Determine most appropriate order of transport","Identify areas for each triage category using colored tarps, flags, tape, etc.","Isolate emotionally disturbed patients (Consider Law Enforcement)","Have green patients ('Walking Wounded') walk to Collection point","Request and assign needed personnel to treatment area","Consider establishing special teams (IV teams, bandaging teams, etc.)","Maintain contact with MEDICAL and assist in moving patients to the transportation area"] },
  MCI_TRANSPORT: { title:"TRANSPORT (4th Company)", color:"red", location:"Scene — Patient Egress Point", reportsTo:"MEDICAL",
    note:"Engineer establishes TRANSPORT AIDE. FF(s) report to MEDICAL.",
    duties:["Locate at assigned patient egress point in the TRANSPORT area","Contact MESH on OPS 320 for bed count","Communicate with STAGING on specified OPS talkgroup","Communicate transport unit destination and ETA to hospital with MESH","Request transporting EMS units by type and quantity from STAGING","Maintain Transport Log","Document patient transport information on triage tag and collect tag stubs","Ensure prior to departure: Unit Transporting, Destination Hospital, Patient Tag Number, Classification (Red/Yellow/Green), Any vital information on patient (sex, age, nature of injuries)"] },
  MCI_STAGING: { title:"STAGING (5th Company)", color:"red", location:"Staging Area", reportsTo:"OPERATIONS",
    note:"FFs report to MEDICAL.",
    duties:["Order all personnel to remain with their units until assigned","Establish the staging area — large enough, allows unimpeded access, easy access to TRANSPORT AREA","Request security for staging area as needed","Provide resources as requested; request resources through OPERATIONS","Maintain and document the status of resources using the STAGING tab","Maintain communications with MEDICAL / OPERATIONS and TRANSPORT","Request buses for use as needed through OPERATIONS","Consider alternative staging/loading location","Ambulance resource management: Level 1 MCI = all units mark In Service following transport. Level 2–3 MCI = following transport, ambulances return to staging emergent unless released by command","Forecast the need for resources depending on scope of incident; maintain a reserve in staging"] },
};

// ─── HTRM CHECKLIST (from High Threat Response Model Checklist, p.10) ──────────
const CHECKLIST = [
  { id:"neutralize", text:"Neutralize / contain assailant(s)", color:"blue", children:[] },
  { id:"icp", text:"Establish Incident Command Post (ICP)", color:"blue", note:"Generally 5th arriving officer (preferably a Supervisor)",
    children:[
      { id:"icp_notify", text:"Notify all responders you assumed Command and are LAW OPS" },
      { id:"icp_ic", text:"LAW OPS is also the Incident Commander until relieved of those duties" },
    ]},
  { id:"interior_acct", text:"Ensure Accountability of Interior Units", color:"blue",
    children:[{ id:"assign_interior", text:"Assign INTERIOR Group Supervisor — preferably a Supervisor" }]},
  { id:"contain", text:"Contain the assailant(s) within the crisis area", color:"blue",
    children:[{ id:"assign_perimeter", text:"Assign PERIMETER Group Supervisor" }]},
  { id:"law_aide", text:"Assign one officer as LAW AIDE to assist in the ICP — preferably a Supervisor", color:"blue", children:[] },
  { id:"unified_cmd", text:"If ICP is secure with no known threats, establish Unified Command", color:"joint",
    children:[
      { id:"dispatch_rpt", text:"Provide DISPATCH a status report" },
      { id:"assailant_status", text:"Assailant(s) Status — Number / Location / Status" },
      { id:"icp_desc", text:"Precise location and description of the ICP" },
      { id:"link_up", text:"Clearly request Fire to 'LINK UP' at the ICP" },
    ]},
  { id:"lcan", text:"Upon arrival of Fire resources at ICP, IC provides a LCAN Report", color:"joint",
    children:[
      { id:"lcan_l", text:"L — Location: location of assailant(s) / exterior access to crisis area" },
      { id:"lcan_c", text:"C — Conditions: known hazards (chemicals, explosives, fire)" },
      { id:"lcan_a", text:"A — Actions: current LAW operations (hunting threat, LE Rescue)" },
      { id:"lcan_n", text:"N — Needs: rescue / medical resources or specific equipment" },
    ]},
  { id:"rtf_prep", text:"Prepare for Rescue Task Force (RTF) Operations", color:"joint",
    children:[
      { id:"assign_protection", text:"Assign PROTECTION Group Supervisor" },
      { id:"assign_recon_sec", text:"Assign one Officer as RECON SECURITY — preferably a senior Officer" },
      { id:"rtf_rp", text:"Record and disseminate RTF Rally Point (RP)" },
    ]},
  { id:"staging", text:"Divert non-emergent resources to staging area", color:"blue",
    children:[
      { id:"assign_staging", text:"Assign LAW STAGING Group Supervisor" },
      { id:"staging_dispatch", text:"Ensure DISPATCH is providing regular announcements for incoming units to report to the staging location" },
    ]},
  { id:"air_ops", text:"Assign AIR OPS Group Supervisor", color:"blue", children:[] },
  { id:"traffic", text:"Assign TRAFFIC Group Supervisor", color:"blue", children:[] },
  { id:"tac_ops", text:"Assign TAC OPS Group Supervisor", color:"blue", children:[] },
  { id:"facility_exec", text:"Ensure integration of FACILITY EXECUTIVE into ICP", color:"amber", children:[] },
  { id:"logistics", text:"Assign LOGISTICS Section Chief", color:"grey", children:[] },
  { id:"mcmap", text:"Assign MCMAP Group Supervisor", color:"blue",
    children:[{ id:"mcmap_rp", text:"Assist with establishing the MCMAP Rally Point (RP)" }]},
  { id:"reuni", text:"Assign representative(s) to the Reunification Site", color:"blue",
    children:[{ id:"assign_law_reuni", text:"Assign LAW REUNIFICATION Group Supervisor" }]},
  { id:"invest", text:"Notify and Integrate Investigations", color:"blue",
    children:[
      { id:"assign_invest", text:"Assign INVESTIGATIONS Group Supervisor" },
      { id:"officer_involved", text:"Initiate Officer Involved Incident Protocol (if applicable)" },
    ]},
  { id:"pio", text:"Begin deliberate and planned efforts to inform the public", color:"blue",
    children:[{ id:"assign_pio", text:"Assign LAW PIO Group Supervisor" }]},
  { id:"eoc", text:"Establish the Emergency Operations Center (EOC) if needed", color:"grey", children:[] },
];

// ─── HOSPITAL STATIC DATA (from MCI Field Guide) ───────────────────────────────
const HOSP_STATIC = {
  hamilton: [
    { name:"IU Fishers", phone:"317-678-1310", addr:"13000 E 136th St, Fishers" },
    { name:"IU North", phone:"317-688-3139", addr:"11700 N Meridian St, Carmel" },
    { name:"Riverview Health", phone:"317-776-7250", addr:"395 Westfield Rd, Noblesville" },
    { name:"Riverview – Fishers ER", phone:"317-214-5750", addr:"9690 E 116th St, Fishers" },
    { name:"Riverview – Westfield ER", phone:"317-214-5600", addr:"17600 Shamrock Blvd, Westfield" },
    { name:"St. Vincent Carmel", phone:"317-582-7300", addr:"13500 N Meridian St, Carmel" },
    { name:"St. Vincent Fishers", phone:"317-415-9180", addr:"13914 Southeastern Pkwy, Fishers" },
    { name:"St. Vincent Heart Ctr", phone:"317-583-5141", addr:"10580 N Meridian St, Indianapolis" },
  ],
  marion: [
    { name:"Eskenazi Hospital", phone:"317-880-6622", addr:"720 Eskenazi Ave, Indianapolis" },
    { name:"IU Methodist", phone:"317-962-1515", addr:"1701 Senate Blvd, Indianapolis" },
    { name:"IU Riley (Peds)", phone:"317-944-3936", addr:"702 Barnhill Dr, Indianapolis", note:"Ped MCI: 4 Red / 8 Yellow / 30 Green" },
    { name:"IU West", phone:"317-217-3500", addr:"1111 Ronald Reagan Pkwy, Avon" },
    { name:"Community East", phone:"317-355-5457", addr:"1500 N Ritter Ave, Indianapolis" },
    { name:"Community North", phone:"317-621-5291", addr:"7150 Clearvista Dr, Indianapolis" },
    { name:"Community South", phone:"317-887-7200", addr:"1402 E County Line Rd, Indianapolis" },
    { name:"Community H&V", phone:"317-621-8755", addr:"8075 N Shadeland Ave, Indianapolis" },
    { name:"St. Vincent Peyton Manning (Peds)", phone:"317-338-1204", addr:"2001 86th St W, Indianapolis", note:"Ped MCI: 2 Red / 6 Yellow / Unlimited Green" },
    { name:"St. Vincent Indianapolis", phone:"317-338-1562", addr:"2001 86th St W, Indianapolis" },
    { name:"St. Francis", phone:"317-528-5262", addr:"8111 S Emerson Ave, Indianapolis" },
    { name:"Hancock Regional", phone:"317-468-4413", addr:"801 N State St, Greenfield" },
    { name:"Hendricks Brownsburg", phone:"317-839-7200", addr:"5942 N Ronald Reagan, Brownsburg" },
    { name:"VA Medical Center", phone:"317-988-2539", addr:"1481 W 10th St, Indianapolis" },
  ],
};

// ─── ORG CHART NODES ───────────────────────────────────────────────────────────
// [id, lines[], x, y, w, h, color, roleKey, parentId]
const ORG_NODES = [
  ["UC",       ["UNIFIED","COMMAND"],         430, 8, 140, 44, "joint", null,  null],
  ["JIC",      ["JOINT INFO","CENTER (JIC)"], 680, 8, 140, 44, "grey",  null,  null],
  // PIOs off JIC
  ["LAW_PIO",  ["LAW PIO"],                   730, 72, 100, 28, "blue",  "LAW_PIO","JIC"],
  ["FIRE_PIO", ["FIRE PIO"],                  845, 72, 90,  28, "red",   null,  "JIC"],
  ["FAC_PIO",  ["FACILITY PIO"],              845, 105,100, 28, "amber", null,  "JIC"],
  ["MUN_PIO",  ["MUNICIPAL PIO"],             845, 138,110, 28, "grey",  null,  "JIC"],
  // Level 1 ops
  ["LAW_OPS",  ["LAW OPS"],                   20,  80, 120, 36, "blue",  "LAW_OPS",  "UC"],
  ["FIRE_OPS", ["FIRE OPS"],                  195, 80, 120, 36, "red",   "FIRE_OPS", "UC"],
  ["LOGISTIC", ["LOGISTICS"],                 370, 80, 110, 36, "grey",  "LOGISTICS","UC"],
  ["FAC_LIAI", ["FACILITY","LIAISON"],        530, 80, 120, 44, "amber", null,  "UC"],
  // LAW OPS children
  ["AIDE",     ["LAW AIDE"],                  10, 155, 100, 28, "blue", "LAW_AIDE","LAW_OPS"],
  ["PROTECT",  ["PROTECTION"],               120, 155, 110, 28, "joint","PROTECTION","LAW_OPS"],
  ["RSEC",     ["RECON","SECURITY"],         120, 188, 110, 36, "joint","RECON_SECURITY","PROTECT"],
  ["INTERIOR", ["INTERIOR"],                  10, 188, 100, 28, "blue", "INTERIOR","LAW_OPS"],
  ["PERIMET",  ["PERIMETER"],                 10, 221, 100, 28, "blue", "PERIMETER","LAW_OPS"],
  ["TRAFFIC",  ["TRAFFIC"],                   10, 254, 100, 28, "blue", "TRAFFIC","LAW_OPS"],
  ["L_STAGE",  ["LAW STAGING"],               10, 287, 100, 28, "blue", "LAW_STAGING","LAW_OPS"],
  ["TACOPS",   ["TAC OPS"],                   10, 320, 100, 28, "blue", "TAC_OPS","LAW_OPS"],
  ["INVESTIG", ["INVESTIGATIONS"],            10, 353, 100, 28, "blue", "INVESTIGATIONS","LAW_OPS"],
  ["INTEL",    ["INTEL"],                    120, 353, 100, 28, "blue", "INTEL","INVESTIG"],
  ["AIR_OPS",  ["AIR OPS"],                   10, 386, 100, 28, "blue", "AIR_OPS","LAW_OPS"],
  ["MCMAP",    ["MCMAP"],                     10, 419, 100, 28, "blue", "MCMAP","LAW_OPS"],
  ["L_REUNI",  ["LAW","REUNIFICATION"],       10, 452, 100, 36, "blue", "LAW_REUNIFICATION","LAW_OPS"],
  // FIRE OPS children
  ["F_AIDE",   ["FIRE AIDE"],                185, 155, 110, 28, "red",   "FIRE_AIDE","FIRE_OPS"],
  ["RESCUE",   ["RESCUE + AIDE"],            185, 188, 110, 28, "joint", "RESCUE","FIRE_OPS"],
  ["RECON",    ["RECON"],                    185, 221, 110, 28, "red",   "RECON","RESCUE"],
  ["RTF",      ["RTF (×6)"],                 185, 254, 110, 28, "joint", "RTF_MEMBERS","RECON"],
  ["F_STAGE",  ["FIRE STAGING"],             185, 297, 110, 28, "red",   "FIRE_STAGING","FIRE_OPS"],
  ["MEDICAL",  ["MEDICAL"],                  185, 330, 110, 28, "red",   "MEDICAL","FIRE_OPS"],
  ["TRIAGE",   ["TRIAGE"],                   185, 363, 110, 28, "red",   "TRIAGE","MEDICAL"],
  ["TREATMT",  ["TREATMENT"],               185, 396, 110, 28, "red",   "TREATMENT","MEDICAL"],
  ["TRANSP",   ["TRANSPORT","+ AIDE"],       185, 429, 110, 36, "red",   "TRANSPORT","MEDICAL"],
  // LOGISTICS children
  ["SERVICE",  ["SERVICE"],                  360, 155, 100, 28, "grey",  "SERVICE","LOGISTIC"],
  ["SUPPORT",  ["SUPPORT"],                  360, 188, 100, 28, "grey",  "SUPPORT","LOGISTIC"],
  ["EMA",      ["EMA"],                      360, 221, 100, 28, "grey",  null,"SERVICE"],
  ["REDCROSS", ["RED CROSS"],                360, 254, 100, 28, "grey",  null,"SERVICE"],
  ["HLTH_D",   ["HEALTH DEPT"],              360, 287, 100, 28, "grey",  null,"SERVICE"],
  ["DPW",      ["DPW / STREET DEPT"],        360, 320, 100, 28, "grey",  null,"SUPPORT"],
  ["TRANS_R",  ["TRANSPORTATION"],           360, 353, 100, 28, "grey",  null,"SUPPORT"],
  // FACILITY LIAISON children
  ["FAC_OPS",  ["FACILITY","OPERATIONS"],   520, 155, 120, 36, "amber", null,"FAC_LIAI"],
  ["FAC_MAIN", ["FACILITY","MAINTENANCE"],  520, 196, 120, 36, "amber", null,"FAC_LIAI"],
  ["FAC_SEC",  ["FACILITY","SECURITY"],     520, 237, 120, 36, "amber", null,"FAC_LIAI"],
  ["FAC_IT",   ["FACILITY IT"],             520, 278, 120, 28, "amber", null,"FAC_LIAI"],
];

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView]         = useState("home");
  const [roleKey, setRoleKey]   = useState(null);
  const [mciKey, setMciKey]     = useState(null);
  const [clTs, setClTs]         = useState({});
  const [hospData, setHospData] = useState({});
  const [tlog, setTlog]         = useState([]);
  const [syncTime, setSyncTime] = useState(null);
  const [syncMsg, setSyncMsg]   = useState("");

  const loadStorage = useCallback(async () => {
    const results = await Promise.allSettled([
      window.storage.get("htrm_cl", true),
      window.storage.get("hosp_data", true),
      window.storage.get("tlog", true),
    ]);
    if (results[0].status === "fulfilled" && results[0].value) {
      try { setClTs(JSON.parse(results[0].value.value)); } catch {}
    }
    if (results[1].status === "fulfilled" && results[1].value) {
      try { setHospData(JSON.parse(results[1].value.value)); } catch {}
    }
    if (results[2].status === "fulfilled" && results[2].value) {
      try { setTlog(JSON.parse(results[2].value.value)); } catch {}
    }
    setSyncTime(new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",second:"2-digit"}));
  }, []);

  useEffect(() => { loadStorage(); }, [loadStorage]);
  useEffect(() => {
    const id = setInterval(loadStorage, 8000);
    return () => clearInterval(id);
  }, [loadStorage]);

  const nav = (v, params = {}) => {
    setView(v);
    if (params.roleKey !== undefined) setRoleKey(params.roleKey);
    if (params.mciKey !== undefined) setMciKey(params.mciKey);
    window.scrollTo(0, 0);
  };

  const toggleCl = async (id) => {
    const n = { ...clTs };
    if (n[id]) { delete n[id]; }
    else {
      const d = new Date();
      n[id] = d.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",second:"2-digit"}) + " " + d.toLocaleDateString();
    }
    setClTs(n);
    setSyncMsg("Saved");
    setTimeout(() => setSyncMsg(""), 2000);
    try { await window.storage.set("htrm_cl", JSON.stringify(n), true); } catch {}
  };

  const updateHosp = async (county, name, field, val) => {
    const nd = { ...hospData };
    if (!nd[county]) nd[county] = {};
    if (!nd[county][name]) nd[county][name] = { red:"", yellow:"", green:"" };
    nd[county][name][field] = val;
    setHospData(nd);
    try { await window.storage.set("hosp_data", JSON.stringify(nd), true); } catch {}
  };

  const addTransport = async (entry) => {
    const nl = [...tlog, { ...entry, id: Date.now() }];
    setTlog(nl);
    try { await window.storage.set("tlog", JSON.stringify(nl), true); } catch {}
  };

  const clearTransport = async () => {
    setTlog([]);
    try { await window.storage.set("tlog", JSON.stringify([]), true); } catch {}
  };

  const s = {
    root: { fontFamily:"'Arial Narrow', 'Segoe UI Condensed', Arial, sans-serif", minHeight:"100vh" },
    hdr: { background:"var(--color-background-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"8px 14px", display:"flex", alignItems:"center", gap:10, position:"sticky", top:0, zIndex:100 },
    hdrBtn: { background:"transparent", border:"0.5px solid var(--color-border-secondary)", color:"var(--color-text-secondary)", padding:"4px 10px", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:12, fontFamily:"inherit" },
    syncDot: { width:7, height:7, borderRadius:"50%", background:"var(--color-background-success)", display:"inline-block", marginRight:4 },
    page: { padding:"14px 16px", maxWidth:1100 },
  };

  const Hdr = () => (
    <div style={s.hdr}>
      <button style={{ ...s.hdrBtn, fontWeight:500 }} onClick={() => nav("home")}>⬅ HOME</button>
      {view === "aai-role" && <button style={s.hdrBtn} onClick={() => nav("aai")}>AAI Org Chart</button>}
      {view === "mci-role" && <button style={s.hdrBtn} onClick={() => nav("mci")}>MCI Overview</button>}
      {(view === "hospitals" || view === "triage" || view === "transport") && <button style={s.hdrBtn} onClick={() => nav("mci")}>MCI Overview</button>}
      <div style={{ flex:1 }} />
      {syncMsg && <span style={{ fontSize:11, color:"var(--color-text-success)" }}>{syncMsg}</span>}
      {syncTime && <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}><span style={s.syncDot} />synced {syncTime}</span>}
    </div>
  );

  return (
    <div style={s.root}>
      {view !== "home" && <Hdr />}
      {view === "home"        && <HomeView nav={nav} />}
      {view === "aai"         && <AAIView nav={nav} />}
      {view === "aai-role"    && <RoleView roleData={AAI[roleKey]} nav={nav} />}
      {view === "aai-checklist" && <ChecklistView clTs={clTs} toggle={toggleCl} nav={nav} />}
      {view === "mci"         && <MCIView nav={nav} />}
      {view === "mci-role"    && <RoleView roleData={MCI[mciKey]} nav={nav} />}
      {view === "hospitals"   && <HospitalView hospData={hospData} update={updateHosp} nav={nav} />}
      {view === "transport"   && <TransportView tlog={tlog} add={addTransport} clear={clearTransport} nav={nav} />}
      {view === "triage"      && <TriageView nav={nav} />}
    </div>
  );
}

// ─── HOME VIEW ─────────────────────────────────────────────────────────────────
function HomeView({ nav }) {
  const btnBase = { border:"none", borderRadius:"var(--border-radius-lg)", cursor:"pointer", padding:"40px 32px", textAlign:"left", width:"100%", fontFamily:"inherit" };
  return (
    <div style={{ padding:24, maxWidth:700 }}>
      <h2 style={{ margin:"0 0 4px", fontWeight:500, fontSize:22, letterSpacing:1 }}>Fishers Public Safety</h2>
      <p style={{ margin:"0 0 28px", color:"var(--color-text-secondary)", fontSize:14 }}>Command &amp; Control — AAI / MCI Operations</p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <button style={{ ...btnBase, background:D.blue.bg, border:`2px solid ${D.blue.bdr}` }} onClick={() => nav("aai")}>
          <div style={{ fontSize:11, letterSpacing:2, color:D.blue.txt, marginBottom:6 }}>ACTIVE ASSAILANT</div>
          <div style={{ fontSize:28, fontWeight:500, color:D.blue.txt }}>AAI</div>
          <div style={{ fontSize:12, color:D.blue.txt, marginTop:8, opacity:0.8 }}>HTRM / Unified Command / RTF Operations</div>
        </button>
        <button style={{ ...btnBase, background:D.red.bg, border:`2px solid ${D.red.bdr}` }} onClick={() => nav("mci")}>
          <div style={{ fontSize:11, letterSpacing:2, color:D.red.txt, marginBottom:6 }}>MASS CASUALTY</div>
          <div style={{ fontSize:28, fontWeight:500, color:D.red.txt }}>MCI</div>
          <div style={{ fontSize:12, color:D.red.txt, marginTop:8, opacity:0.8 }}>Field Guide / Triage / Hospital Tracking</div>
        </button>
      </div>
      <p style={{ marginTop:20, fontSize:11, color:"var(--color-text-secondary)" }}>Shared sync active — all entries visible to connected users in real time.</p>
    </div>
  );
}

// ─── ORG CHART SVG ─────────────────────────────────────────────────────────────
function OrgChart({ nav }) {
  const vw = 980, vh = 520;
  const nodeMap = {};
  ORG_NODES.forEach(n => { nodeMap[n[0]] = n; });

  const nodeEl = (n) => {
    const [id, lines, x, y, w, h, color, roleKey] = n;
    const dc = D[color];
    const clickable = !!roleKey;
    return (
      <g key={id} style={{ cursor: clickable ? "pointer" : "default" }}
        onClick={() => clickable && nav("aai-role", { roleKey })}>
        <rect x={x} y={y} width={w} height={h} rx={4}
          fill={dc.bg} stroke={dc.bdr} strokeWidth={1.5}
          style={{ filter: clickable ? "none" : "none" }} />
        {lines.map((ln, i) => (
          <text key={i} x={x + w / 2} y={y + (h / (lines.length + 1)) * (i + 1) + 1}
            textAnchor="middle" fontSize={11} fontWeight={clickable ? 500 : 400}
            fill={dc.txt} fontFamily="'Arial Narrow', Arial, sans-serif">
            {ln}
          </text>
        ))}
        {clickable && <rect x={x} y={y} width={w} height={h} rx={4} fill="transparent" stroke="transparent" />}
      </g>
    );
  };

  const edges = ORG_NODES.filter(n => n[8]).map(n => {
    const [id, , x, y, w, h] = n;
    const par = nodeMap[n[8]];
    if (!par) return null;
    const [, , px, py, pw, ph] = par;
    const cx = x + w / 2;
    const cy = y;
    const pcx = px + pw / 2;
    const pcy = py + ph;
    const mid = (cy + pcy) / 2;
    return (
      <path key={id + "_e"} d={`M${pcx},${pcy} L${pcx},${mid} L${cx},${mid} L${cx},${cy}`}
        fill="none" stroke="var(--color-border-secondary)" strokeWidth={0.8} />
    );
  });

  return (
    <div style={{ overflowX:"auto", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)" }}>
      <svg viewBox={`0 0 ${vw} ${vh}`} style={{ width:vw, height:vh, display:"block" }}>
        {edges}
        {ORG_NODES.map(nodeEl)}
      </svg>
    </div>
  );
}

// ─── AAI VIEW ──────────────────────────────────────────────────────────────────
function AAIView({ nav }) {
  return (
    <div style={{ padding:"14px 16px" }}>
      <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
        <button style={discBtn("blue")} onClick={() => nav("aai-role", { roleKey:"LAW_OPS" })}>Law Ops Overview</button>
        <button style={discBtn("red")} onClick={() => nav("aai-role", { roleKey:"FIRE_OPS" })}>Fire Ops Overview</button>
        <button style={{ ...discBtn("joint"), background:D.joint.bg, border:`1px solid ${D.joint.bdr}`, color:D.joint.txt }} onClick={() => nav("aai-checklist")}>HTRM Checklist</button>
      </div>
      <div style={{ marginBottom:8, fontSize:12, color:"var(--color-text-secondary)" }}>Click any highlighted box to view duties and responsibilities.</div>
      <OrgChart nav={nav} />
      <div style={{ display:"flex", gap:16, marginTop:10, flexWrap:"wrap" }}>
        {Object.entries(D).map(([k, v]) => (
          <div key={k} style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:14, height:14, borderRadius:2, background:v.bg, border:`1px solid ${v.bdr}` }} />
            <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{v.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function discBtn(color) {
  return { background: D[color].bg, border:`1px solid ${D[color].bdr}`, color: D[color].txt,
    padding:"5px 12px", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:12,
    fontFamily:"inherit", fontWeight:500 };
}

// ─── ROLE VIEW (shared by AAI and MCI) ────────────────────────────────────────
function RoleView({ roleData: r, nav }) {
  if (!r) return <div style={{ padding:16, color:"var(--color-text-secondary)" }}>Role not found.</div>;
  const dc = D[r.color];
  return (
    <div style={{ padding:"14px 16px", maxWidth:800 }}>
      <div style={{ background:dc.bg, border:`1px solid ${dc.bdr}`, borderRadius:"var(--border-radius-lg)", padding:"12px 16px", marginBottom:16 }}>
        <div style={{ fontSize:10, letterSpacing:2, color:dc.txt, marginBottom:2 }}>{dc.label}</div>
        <div style={{ fontSize:22, fontWeight:500, color:dc.txt }}>{r.title}</div>
        <div style={{ display:"flex", gap:16, marginTop:6, fontSize:12, color:dc.txt, opacity:0.85 }}>
          <span>📍 {r.location}</span>
          <span>Reports to: {r.reportsTo}</span>
        </div>
      </div>
      {r.note && <div style={{ background:"var(--color-background-warning)", border:"0.5px solid var(--color-border-warning)", color:"var(--color-text-warning)", borderRadius:"var(--border-radius-md)", padding:"8px 12px", marginBottom:14, fontSize:13 }}>{r.note}</div>}
      <div style={{ fontSize:10, letterSpacing:2, color:"var(--color-text-secondary)", marginBottom:8, textTransform:"uppercase" }}>Duties &amp; Responsibilities</div>
      <ul style={{ margin:0, paddingLeft:20, lineHeight:1.8 }}>
        {r.duties.map((d, i) => <li key={i} style={{ marginBottom:3, fontSize:14 }}>{d}</li>)}
      </ul>
      {r.title === "MEDICAL" && (
        <button style={{ ...discBtn("red"), marginTop:16 }} onClick={() => nav("hospitals")}>
          Hospital Bed Count / Tracker →
        </button>
      )}
      {r.title === "TRANSPORT + AIDE" && (
        <button style={{ ...discBtn("red"), marginTop:16 }} onClick={() => nav("transport")}>
          Transport Log →
        </button>
      )}
    </div>
  );
}

// ─── HTRM CHECKLIST VIEW ───────────────────────────────────────────────────────
function ChecklistView({ clTs, toggle, nav }) {
  const now = new Date().toLocaleDateString();
  const done = Object.keys(clTs).length;
  const total = CHECKLIST.reduce((a, c) => a + 1 + c.children.length, 0);

  return (
    <div style={{ padding:"14px 16px", maxWidth:780 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
        <div>
          <span style={{ fontSize:16, fontWeight:500 }}>HTRM Checklist</span>
          <span style={{ marginLeft:10, fontSize:12, color:"var(--color-text-secondary)" }}>{done} / {total} checked</span>
        </div>
        <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>Checkmarks sync to all users</div>
      </div>
      <div style={{ marginBottom:4, fontSize:11, color:"var(--color-text-secondary)" }}>Check items to log timestamp. Source: Fishers High Threat Response Model Checklist.</div>
      {CHECKLIST.map((item) => (
        <ClItem key={item.id} item={item} clTs={clTs} toggle={toggle} depth={0} />
      ))}
      <div style={{ marginTop:10, padding:"8px 12px", background:"var(--color-background-info)", border:"0.5px solid var(--color-border-info)", borderRadius:"var(--border-radius-md)", fontSize:12, color:"var(--color-text-info)" }}>
        Upon 'LINK UP', Fire/EMS will send: 1st Battalion Chief/BAT (FIRE OPS), 2nd Battalion Chief/BAT (RECON), EMS Duty Officer/EDO (MEDICAL), 1x suppression apparatus (Setup RTF RP and RESCUE)
      </div>
    </div>
  );
}

function ClItem({ item, clTs, toggle, depth }) {
  const dc = D[item.color] || D.grey;
  const checked = !!clTs[item.id];
  return (
    <div style={{ marginLeft: depth * 20 }}>
      <div style={{ display:"flex", alignItems:"flex-start", gap:8, padding:"5px 8px", marginBottom:2, background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", border:`0.5px solid ${checked ? dc.bdr : "var(--color-border-tertiary)"}` }}
        onClick={() => toggle(item.id)} style2={{ cursor:"pointer" }}>
        <div style={{ marginTop:2, cursor:"pointer" }} onClick={() => toggle(item.id)}>
          <div style={{ width:16, height:16, borderRadius:3, border:`1.5px solid ${dc.bdr}`, background: checked ? dc.bdr : "transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            {checked && <span style={{ color:"#fff", fontSize:10, fontWeight:700 }}>✓</span>}
          </div>
        </div>
        <div style={{ flex:1 }}>
          <span style={{ fontSize:13, fontWeight: depth === 0 ? 500 : 400, color: checked ? "var(--color-text-secondary)" : "var(--color-text-primary)", textDecoration: checked ? "line-through" : "none" }}>
            {item.text}
          </span>
          {item.note && <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginTop:1 }}>{item.note}</div>}
          {checked && <div style={{ fontSize:11, color:dc.txt, marginTop:1 }}>✓ {clTs[item.id]}</div>}
        </div>
        <div style={{ width:10, height:10, borderRadius:2, background:dc.bg, border:`1px solid ${dc.bdr}`, flexShrink:0, marginTop:3 }} />
      </div>
      {item.children.map(ch => (
        <ClItem key={ch.id} item={{ ...ch, color: item.color, children:[] }} clTs={clTs} toggle={toggle} depth={depth + 1} />
      ))}
    </div>
  );
}

// ─── MCI VIEW ──────────────────────────────────────────────────────────────────
function MCIView({ nav }) {
  const arrival = [
    { arr:"1st", role:"COMMAND", fn:"OIC establishes COMMAND; assumes MEDICAL until relieved. FFs control hazards, rescue victims, initiate triage/treatment.", key:"COMMAND" },
    { arr:"2nd", role:"TRIAGE", fn:"OIC establishes TRIAGE. FFs conduct triage.", key:"MCI_TRIAGE" },
    { arr:"3rd", role:"TREATMENT", fn:"OIC establishes TREATMENT. FFs conduct treatment.", key:"MCI_TREATMENT" },
    { arr:"4th", role:"TRANSPORT", fn:"OIC establishes TRANSPORT. Engineer = TRANSPORT AIDE. FF(s) → MEDICAL.", key:"MCI_TRANSPORT" },
    { arr:"5th", role:"STAGING", fn:"OIC establishes STAGING. FFs → MEDICAL.", key:"MCI_STAGING" },
    { arr:"1st BAT", role:"COMMAND", fn:"Upon arrival, assumes/establishes COMMAND.", key:"COMMAND" },
    { arr:"2nd BAT", role:"OPERATIONS", fn:"Upon arrival, establishes OPERATIONS.", key:"OPERATIONS" },
    { arr:"EDO", role:"MEDICAL", fn:"Establish/assume COMMAND if Battalion not yet on scene. Assumes/establishes MEDICAL.", key:"MCI_MEDICAL" },
  ];

  return (
    <div style={{ padding:"14px 16px", maxWidth:900 }}>
      <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
        <button style={discBtn("red")} onClick={() => nav("hospitals")}>Hospital Bed Tracker</button>
        <button style={discBtn("red")} onClick={() => nav("transport")}>Transport Log</button>
        <button style={discBtn("red")} onClick={() => nav("triage")}>Ten Second Triage</button>
      </div>

      <div style={{ marginBottom:14 }}>
        <div style={{ fontSize:10, letterSpacing:2, color:"var(--color-text-secondary)", marginBottom:6, textTransform:"uppercase" }}>MCI Levels</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
          {[["Level I", "Patients exceed on-scene resources. Not > 15 patients.", "var(--color-background-warning)","var(--color-border-warning)","var(--color-text-warning)"],
            ["Level II", "Routinely 16–25 patients.", "var(--color-background-danger)","var(--color-border-danger)","var(--color-text-danger)"],
            ["Level III", "Routinely > 25 patients.", "#FCEBEB","#A32D2D","#791F1F"]].map(([t, d, bg, bdr, txt]) => (
            <div key={t} style={{ background:bg, border:`0.5px solid ${bdr}`, borderRadius:"var(--border-radius-md)", padding:"8px 10px" }}>
              <div style={{ fontWeight:500, fontSize:13, color:txt }}>{t}</div>
              <div style={{ fontSize:12, color:txt, marginTop:2 }}>{d}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginTop:6, padding:"6px 10px", background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)" }}>
          Consider upgrading to the next level when on-scene resources are taxed regardless of the number of patients.
        </div>
      </div>

      <div style={{ fontSize:10, letterSpacing:2, color:"var(--color-text-secondary)", marginBottom:8, textTransform:"uppercase" }}>Order of Arrival</div>
      <div style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", overflow:"hidden" }}>
        {arrival.map((row, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:0, borderBottom: i < arrival.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
            <div style={{ width:64, padding:"8px 10px", background:"var(--color-background-secondary)", fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", flexShrink:0 }}>{row.arr}</div>
            <button onClick={() => nav("mci-role", { mciKey: row.key })}
              style={{ width:120, padding:"8px 10px", background:D.red.bg, border:"none", borderLeft:"0.5px solid var(--color-border-tertiary)", cursor:"pointer", fontSize:12, fontWeight:500, color:D.red.txt, textAlign:"left", fontFamily:"inherit", flexShrink:0 }}>
              {row.role}
            </button>
            <div style={{ padding:"8px 10px", fontSize:12, color:"var(--color-text-primary)", flex:1, borderLeft:"0.5px solid var(--color-border-tertiary)" }}>{row.fn}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop:16 }}>
        <div style={{ fontSize:10, letterSpacing:2, color:"var(--color-text-secondary)", marginBottom:8, textTransform:"uppercase" }}>Role Detail Pages</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
          {Object.entries(MCI).map(([k, r]) => (
            <button key={k} style={discBtn("red")} onClick={() => nav("mci-role", { mciKey: k })}>{r.title}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── HOSPITAL TRACKER ──────────────────────────────────────────────────────────
function HospitalView({ hospData, update, nav }) {
  const [county, setCounty] = useState("hamilton");
  const tabs = [["hamilton","Hamilton County"],["marion","Marion County"]];
  const inp = { width:44, padding:"3px 4px", borderRadius:3, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", color:"var(--color-text-primary)", textAlign:"center", fontSize:12, fontFamily:"inherit" };

  return (
    <div style={{ padding:"14px 16px", maxWidth:900 }}>
      <div style={{ display:"flex", gap:0, marginBottom:14, border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", overflow:"hidden", width:"fit-content" }}>
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => setCounty(k)}
            style={{ padding:"6px 16px", background: county === k ? D.red.bg : "transparent", border:"none", borderRight: k === "hamilton" ? "0.5px solid var(--color-border-secondary)" : "none", cursor:"pointer", fontSize:13, fontWeight: county === k ? 500 : 400, color: county === k ? D.red.txt : "var(--color-text-secondary)", fontFamily:"inherit" }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ marginBottom:8, fontSize:11, color:"var(--color-text-secondary)" }}>
        Enter available beds per category. Data syncs to all connected users. Contact MESH on OPS 320 for live bed count.
        <strong style={{ marginLeft:6 }}>MESH Manager Pager: (317) 310-6762</strong>
      </div>

      <div style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", overflow:"hidden" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 60px 60px 60px 160px", background:"var(--color-background-secondary)", borderBottom:"0.5px solid var(--color-border-secondary)", padding:"6px 10px", gap:8 }}>
          <span style={{ fontSize:11, fontWeight:500, color:"var(--color-text-secondary)" }}>HOSPITAL</span>
          <span style={{ fontSize:11, fontWeight:500, color:"#A32D2D", textAlign:"center" }}>RED</span>
          <span style={{ fontSize:11, fontWeight:500, color:"#7C6A00", textAlign:"center" }}>YELLOW</span>
          <span style={{ fontSize:11, fontWeight:500, color:"#1A5C2A", textAlign:"center" }}>GREEN</span>
          <span style={{ fontSize:11, fontWeight:500, color:"var(--color-text-secondary)" }}>CONTACT</span>
        </div>
        {HOSP_STATIC[county].map((h) => {
          const hd = hospData[county]?.[h.name] || {};
          return (
            <div key={h.name} style={{ display:"grid", gridTemplateColumns:"1fr 60px 60px 60px 160px", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"6px 10px", alignItems:"center", gap:8 }}>
              <div>
                <div style={{ fontSize:13, fontWeight:500 }}>{h.name}</div>
                <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{h.addr}</div>
                {h.note && <div style={{ fontSize:11, color:"var(--color-text-warning)" }}>{h.note}</div>}
              </div>
              {["red","yellow","green"].map(f => (
                <input key={f} type="number" min={0} value={hd[f] || ""} placeholder="—"
                  onChange={e => update(county, h.name, f, e.target.value)}
                  style={{ ...inp, borderColor: f === "red" ? "#A32D2D" : f === "yellow" ? "#B8860B" : "#1A5C2A" }} />
              ))}
              <div style={{ fontSize:12, color:"var(--color-text-info)" }}>{h.phone}</div>
            </div>
          );
        })}
      </div>

      {county === "hamilton" && (
        <div style={{ marginTop:12, padding:"8px 12px", background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", fontSize:12 }}>
          <strong>Pediatric MCI Criteria:</strong> 4 RED tagged patients OR total &gt; 12 RED + YELLOW combined.<br />
          <strong>Riley Hospital:</strong> 4 Red / 8 Yellow / 30 Green (estimates — activate MESH for accurate info)<br />
          <strong>St. Vincent Peyton Manning Children's:</strong> 2 Red / 6 Yellow / Unlimited Green
        </div>
      )}
    </div>
  );
}

// ─── TRANSPORT LOG ─────────────────────────────────────────────────────────────
function TransportView({ tlog, add, clear, nav }) {
  const [form, setForm] = useState({ time:"", tag:"", cat:"Red", sex:"", age:"", dest:"", by:"" });
  const cats = ["Red","Yellow","Green"];

  const submit = () => {
    if (!form.tag && !form.dest) return;
    const t = form.time || new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    add({ ...form, time: t, num: tlog.length + 1 });
    setForm({ time:"", tag:"", cat:"Red", sex:"", age:"", dest:"", by:"" });
  };

  const catColor = { Red:"#A32D2D", Yellow:"#7C6A00", Green:"#1A5C2A" };
  const fi = { padding:"4px 6px", borderRadius:3, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", color:"var(--color-text-primary)", fontSize:12, fontFamily:"inherit", width:"100%" };

  return (
    <div style={{ padding:"14px 16px", maxWidth:950 }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
        <span style={{ fontSize:16, fontWeight:500 }}>Transport Log</span>
        <span style={{ fontSize:12, color:"var(--color-text-secondary)" }}>{tlog.length} entries</span>
        <div style={{ flex:1 }} />
        <button onClick={clear} style={{ ...discBtn("grey"), fontSize:11 }}>Clear All</button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:6, marginBottom:12, background:"var(--color-background-secondary)", padding:"10px", borderRadius:"var(--border-radius-md)", border:"0.5px solid var(--color-border-tertiary)" }}>
        {[["Time","time","80px"],["Tag #","tag","80px"],["Sex","sex","50px"],["Age","age","50px"]].map(([lbl, key, w]) => (
          <div key={key}>
            <div style={{ fontSize:10, color:"var(--color-text-secondary)", marginBottom:2 }}>{lbl}</div>
            <input style={{ ...fi, width:w }} value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})} />
          </div>
        ))}
        <div>
          <div style={{ fontSize:10, color:"var(--color-text-secondary)", marginBottom:2 }}>Category</div>
          <select style={{ ...fi }} value={form.cat} onChange={e => setForm({...form,cat:e.target.value})}>
            {cats.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize:10, color:"var(--color-text-secondary)", marginBottom:2 }}>Destination</div>
          <select style={{ ...fi }} value={form.dest} onChange={e => setForm({...form,dest:e.target.value})}>
            <option value="">Select...</option>
            {[...HOSP_STATIC.hamilton, ...HOSP_STATIC.marion].map(h => <option key={h.name}>{h.name}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize:10, color:"var(--color-text-secondary)", marginBottom:2 }}>Unit</div>
          <input style={{ ...fi }} value={form.by} onChange={e => setForm({...form,by:e.target.value})} />
        </div>
      </div>
      <button onClick={submit} style={{ ...discBtn("red"), marginBottom:16, fontWeight:500 }}>+ Add Entry</button>

      {tlog.length === 0 && <div style={{ color:"var(--color-text-secondary)", fontSize:13 }}>No transport entries yet.</div>}
      {tlog.length > 0 && (
        <div style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", overflow:"hidden", overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:"var(--color-background-secondary)" }}>
                {["#","Time","Tag","Cat","Sex","Age","Destination","Unit"].map(h => (
                  <th key={h} style={{ padding:"6px 8px", textAlign:"left", fontWeight:500, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-secondary)", whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tlog.map((e, i) => (
                <tr key={e.id} style={{ borderBottom:"0.5px solid var(--color-border-tertiary)", background: i % 2 === 0 ? "transparent" : "var(--color-background-secondary)" }}>
                  <td style={{ padding:"5px 8px", color:"var(--color-text-secondary)" }}>{i+1}</td>
                  <td style={{ padding:"5px 8px" }}>{e.time}</td>
                  <td style={{ padding:"5px 8px" }}>{e.tag}</td>
                  <td style={{ padding:"5px 8px" }}>
                    <span style={{ background: e.cat === "Red" ? "#FCEBEB" : e.cat === "Yellow" ? "#FFFBE6" : "#EAF3DE", color: catColor[e.cat], padding:"1px 6px", borderRadius:3, fontWeight:500, fontSize:11 }}>{e.cat}</span>
                  </td>
                  <td style={{ padding:"5px 8px" }}>{e.sex}</td>
                  <td style={{ padding:"5px 8px" }}>{e.age}</td>
                  <td style={{ padding:"5px 8px" }}>{e.dest}</td>
                  <td style={{ padding:"5px 8px" }}>{e.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── TEN SECOND TRIAGE ─────────────────────────────────────────────────────────
function TriageView({ nav }) {
  const box = (label, color, note) => (
    <div style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"5px 12px", borderRadius:"var(--border-radius-md)", background: color === "green" ? "#EAF3DE" : color === "red" ? "#FCEBEB" : color === "yellow" ? "#FFFBE6" : "#2C2C2A", border:`1px solid ${color === "green" ? "#3B6D11" : color === "red" ? "#A32D2D" : color === "yellow" ? "#7C6A00" : "#5F5E5A"}` }}>
      <span style={{ fontWeight:500, color: color === "green" ? "#3B6D11" : color === "red" ? "#A32D2D" : color === "yellow" ? "#7C6A00" : "#F1EFE8", fontSize:13 }}>{label}</span>
      {note && <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}>({note})</span>}
    </div>
  );

  const step = (num, q, children) => (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
        <div style={{ width:24, height:24, borderRadius:"50%", background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-secondary)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:500, flexShrink:0 }}>{num}</div>
        <span style={{ fontWeight:500, fontSize:14 }}>{q}</span>
      </div>
      <div style={{ marginLeft:32 }}>{children}</div>
    </div>
  );

  return (
    <div style={{ padding:"14px 16px", maxWidth:700 }}>
      <div style={{ marginBottom:16, fontSize:16, fontWeight:500 }}>Ten Second Triage (TST)</div>
      <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:16 }}>Source: Fishers Fire &amp; Emergency Services MCI Field Guide v2.1</div>

      {step(1, "Is the patient walking?", (
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <span style={{ fontSize:12, color:D.grey.txt }}>YES →</span> {box("MINIMAL","green","Green")}
          <span style={{ fontSize:12, color:D.grey.txt, marginLeft:10 }}>NO → Go to step 2</span>
        </div>
      ))}

      {step(2, "Severe bleeding?", (
        <div>
          <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
            <span style={{ fontSize:12, color:D.grey.txt }}>YES →</span>
            <span style={{ fontSize:12, background:"var(--color-background-info)", color:"var(--color-text-info)", padding:"2px 8px", borderRadius:3 }}>Pressure / Tourniquet / Packing</span>
            <span style={{ fontSize:12 }}>→</span> {box("IMMEDIATE","red","Red")}
          </div>
          <div style={{ fontSize:12, color:D.grey.txt }}>NO → Go to step 3</div>
        </div>
      ))}

      {step(3, "Talking normally?", (
        <div>
          <div style={{ marginBottom:6 }}>
            <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
              <span style={{ fontSize:12, color:D.grey.txt }}>YES →</span>
              <span style={{ fontSize:12 }}>Torso or back penetrating injury? (neck, groin, armpit, front, back, buttocks)</span>
            </div>
            <div style={{ marginLeft:24, display:"flex", gap:16 }}>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}><span style={{ fontSize:12, color:D.grey.txt }}>YES →</span> {box("IMMEDIATE","red","Red")}</div>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}><span style={{ fontSize:12, color:D.grey.txt }}>NO →</span> {box("DELAYED","yellow","Yellow")}</div>
            </div>
          </div>
          <div style={{ fontSize:12, color:D.grey.txt }}>NO → Go to step 4</div>
        </div>
      ))}

      {step(4, "Breathing? (Open airway first)", (
        <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
          <span style={{ fontSize:12, background:"var(--color-background-secondary)", padding:"2px 8px", borderRadius:3 }}>Place in recovery position</span>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}><span style={{ fontSize:12 }}>YES →</span> {box("IMMEDIATE","red","Red")}</div>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}><span style={{ fontSize:12 }}>NO →</span> {box("DEAD","black")} <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}>CPR only if resources permit</span></div>
        </div>
      ))}

      <div style={{ marginTop:20, background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", padding:"12px 14px" }}>
        <div style={{ fontSize:12, fontWeight:500, marginBottom:8 }}>TST Triage Considerations</div>
        {["Critically wounded patients who are walking (e.g., gunshot to torso): sit down and treat as 'Not Walking' Red/Immediate.",
          "Pediatric patients who cannot walk or talk due to age (usually <2 years): triage as 'Not Walking' Red/Immediate to avoid missing significant injuries.",
          "Patients who are confused or have altered level of consciousness: consider 'Not Talking Normally' and prioritize as Red/Immediate due to concerns for TBI.",
          "Place triage marker (tag, wrist band, or tape) to uppermost limb such as the wrist.",
          "Red/Immediate patients should be prioritized for transport to a trauma center.",
          "Yellow/Delayed patients can potentially be transported to a non-trauma center at the discretion of the Transport officer.",
          "Re-triage patients once moved to a casualty collection point."].map((t,i) => (
          <div key={i} style={{ display:"flex", gap:6, marginBottom:5 }}>
            <span style={{ color:D.red.txt, flexShrink:0 }}>•</span>
            <span style={{ fontSize:12 }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
