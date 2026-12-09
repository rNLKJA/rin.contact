/**
 * Copy for /projects/epsb-data-leadership, a case study of how Rin leads data
 * work in the Ethical and Professional Standards Branch (EPSB) of South
 * Australia Police without formal line authority. It is written as evidence for
 * manager-level applications and sits beside /projects/professional-standards-reporting.
 *
 * English only for now. Strings are { en } objects so a zh translation can be
 * added later without touching the page; the page falls back to en.
 *
 * Public-facing rules (from Rin's achievements record, check 8 and 9):
 * - No internal system names. The site's build bans them (lib/career-check.js),
 *   so say "the complaint-management system".
 * - No SAPOL data, case details, system internals or internal document titles.
 * - Only these figures: about a third of roughly 270,000 files; 100+ people in
 *   under 10 minutes (in trial); about an hour down to about 10 minutes.
 * - Never "managed a team", "supervised" or "direct reports".
 */

export const COPY = {
  metaTitle: {
    en: "Leading data without authority at SAPOL EPSB · Case study · rin.contact",
  },
  metaDescription: {
    en: "How Rin Huang, the sole data analyst in South Australia Police's Ethical and Professional Standards Branch, leads system change, automation and data decisions without formal line authority. Three cases: a file-opening fault, probity check automation and a template editor.",
  },
  back: { en: "Back to projects" },
  label: { en: "Case study · Data leadership" },
  title: { en: "Leading without authority" },
  fullName: { en: "SAPOL EPSB · System change, automation and data decisions" },
  tagline: {
    en: "I am the only data analyst in the branch. Nobody reports to me, yet the data decisions are mine to make, so I lead by getting the right experts in the room, checking the evidence myself and owning the final call.",
  },
  status: {
    en: "Senior Data Analyst (ASO7), South Australia Police, since March 2026",
  },
  notice: {
    en: "This page describes how the work was led, not what it contains. The systems, data and files belong to SAPOL and stay internal, so the page names no internal system, gives no case details and uses only the three figures shown below.",
  },
  jump: { en: "Read the three cases" },

  position: {
    title: { en: "The position" },
    body: [
      {
        en: "The Ethical and Professional Standards Branch looks after complaints, integrity and professional standards for South Australia Police. I am its sole data analyst, so all of the branch's data work runs through me: reporting, data quality, automation and the complaint-management system the branch relies on.",
      },
      {
        en: "I have no formal line authority. The people who know each process best, from investigators to probity and administration staff, do not report to me, and the vendor that builds the system answers to its contract, not to me. What I do own is the data. When a question comes down to how something is counted, checked or changed in the system, the final decision is mine.",
      },
      {
        en: "That combination is the leadership problem this page is about: carrying full accountability for an outcome while depending on people you cannot direct.",
      },
    ],
  },

  approach: {
    title: { en: "How I lead from that position" },
    items: [
      {
        title: { en: "Bring in the domain experts" },
        body: {
          en: "The people who do the work know where it breaks. I start from their process and their rules, and build or fix around them rather than around my own assumptions.",
        },
      },
      {
        title: { en: "Find the cause myself" },
        body: {
          en: "Before I ask anyone else to act, I trace the problem to its cause with evidence. A request backed by a clear diagnosis is easier to agree to than one backed by rank.",
        },
      },
      {
        title: { en: "Own the final data call" },
        body: {
          en: "I gather views, then make the decision on how data is counted, checked or changed, and I record why, so the decision can be questioned and still holds up.",
        },
      },
      {
        title: { en: "Verify before it reaches people" },
        body: {
          en: "Vendor scripts are reviewed in a sandbox before production, and fixes are checked by script rather than by trust. Colleagues should not be the ones who find the fault.",
        },
      },
    ],
  },

  cases: {
    title: { en: "Three cases" },
    glance: [
      {
        value: { en: "~1 in 3" },
        label: {
          en: "Of roughly 270,000 files would not open in the new interface. Cause traced, fix verified",
        },
      },
      {
        value: { en: "100+ in <10 min" },
        label: { en: "People checked by the probity pipeline, in trial" },
      },
      {
        value: { en: "~1 hr → ~10 min" },
        label: { en: "Time for a template change with the Template Builder" },
      },
    ],
    items: [
      {
        id: "file-opening",
        title: { en: "A third of the files would not open" },
        rows: [
          {
            k: { en: "Situation" },
            v: {
              en: "After the move to the complaint-management system's new interface, about a third of roughly 270,000 files would not open, so those records could not be read through the new interface.",
            },
          },
          {
            k: { en: "What I did" },
            v: {
              en: "I traced the fault to document-based routing in the new interface, so the vendor had a precise cause to fix rather than a list of symptoms. When the fix arrived, I did not take it on trust. I wrote a script against the system's REST API to check that the files now opened, instead of spot-checking a handful by hand.",
            },
          },
          {
            k: { en: "Leadership point" },
            v: {
              en: "I had no authority over the vendor. What moved the fix was a diagnosis they could act on, and what closed the issue was evidence that covered the whole set of files, not a sample.",
            },
          },
        ],
      },
      {
        id: "probity",
        title: { en: "Probity checks, file by file" },
        rows: [
          {
            k: { en: "Situation" },
            v: {
              en: "Probity checks were done by hand, file by file, for each person being checked.",
            },
          },
          {
            k: { en: "What I did" },
            v: {
              en: "I built an ETL process with a conditional pipeline that applies the probity rules and feeds a refreshable SharePoint spreadsheet. The results land in a spreadsheet staff already know how to use, and the rules follow the unit's own probity guidance rather than rules I invented.",
            },
          },
          {
            k: { en: "Result so far" },
            v: {
              en: "It is still in trial. In the trial, it checks more than 100 people in under 10 minutes.",
            },
          },
          {
            k: { en: "Leadership point" },
            v: {
              en: "The probity rules belong to the people who apply them. My job was to turn their process into something repeatable, and to own the data decisions that make it reliable.",
            },
          },
        ],
      },
      {
        id: "template-builder",
        title: { en: "Template Builder" },
        rows: [
          {
            k: { en: "Situation" },
            v: {
              en: "The branch uses structured summary and narrative templates, including Admin Order, Register of Association (ROA) and Probity. Maintaining them fell to me, and a single template change took me about an hour.",
            },
          },
          {
            k: { en: "What I did" },
            v: {
              en: "I built the Template Builder, a web editor with a live preview, so a template change can be seen as it is made.",
            },
          },
          {
            k: { en: "Result so far" },
            v: {
              en: "The same template change now takes about 10 minutes. Colleagues do not use the editor yet, and the plan is for the whole team to use it going forward.",
            },
          },
          {
            k: { en: "Leadership point" },
            v: {
              en: "A tool only one person uses is still a single point of failure. The next step is the one that counts: handing it to the team so template changes no longer wait on me.",
            },
          },
        ],
      },
    ],
  },

  change: {
    title: { en: "Owning system change" },
    intro: {
      en: "Beyond the three cases, I lead change, upgrade and implementation planning for the complaint-management system. That covers the full cycle:",
    },
    steps: [
      { en: "Changes and enhancements" },
      { en: "Testing" },
      { en: "User acceptance testing" },
      { en: "Configuration" },
      { en: "Deployment" },
      { en: "Post-implementation support" },
    ],
    body: [
      {
        en: "Each stage depends on someone else: the vendor writes the scripts, the business areas test against their own processes, and users live with the result. I coordinate those people and decide when a change is ready.",
      },
      {
        en: "I review vendor scripts in a sandbox before anything reaches production. It is the simplest form of assurance I can offer the branch: a change is checked by someone accountable for the data before it can touch the live system.",
      },
    ],
  },

  standing: {
    title: { en: "Where things stand" },
    body: [
      {
        en: "Two of the three cases are not finished, and I would rather say so. Probity automation is in trial and has not been adopted. The Template Builder works, but my colleagues have not started using it. The file-opening fault is fixed and verified.",
      },
      {
        en: "The common thread is the gap I am working to close: moving from results I deliver myself to results the team delivers with the tools and decisions I put in place.",
      },
    ],
  },

  related: {
    en: "For the reporting side of the same role, see the EPSB Analytics case study.",
  },
  relatedLink: { en: "EPSB Analytics" },
  footerNote: {
    en: "Written by Rin Huang. Figures are approximate and limited to those above. Nothing on this page comes from SAPOL data, and it speaks for me, not for SAPOL.",
  },
  contact: { en: "Get in touch" },
};
