export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.setHeader("X-Powered-By", "rin.contact");

  res.status(200).json({
    meta: {
      updated: "2026-11-03",
      timezone: "Australia/Adelaide (UTC+9:30, or UTC+10:30 in daylight saving)",
      location: "Adelaide, SA, Australia",
      note: "Manually curated. Inspired by nownownow.com",
      source: "https://rin.contact/info/now",
    },
    status: "open_to_opportunities",
    building: [
      "Quarterly Use of Force and annual Vehicle Pursuit reports, and complaint-management API tooling for SAPOL's Ethical and Professional Standards Branch",
      "This website, apparently — new easter eggs every sprint",
    ],
    paused: [
      "Mapiva, a map-first social discovery app for iOS and Android: development paused in October 2026, with a working alpha test build",
    ],
    learning: [
      "Causal inference methods for observational data",
      "Rust — slowly, patiently, with great humility",
      "How to explain model uncertainty to non-technical stakeholders",
    ],
    reading: [
      { title: "Thinking, Fast and Slow", author: "Daniel Kahneman" },
      { title: "The Signal and the Noise", author: "Nate Silver" },
      { title: "Staff Engineer", author: "Will Larson" },
    ],
    listening: [
      "Lo-fi hip hop while writing SQL",
      "Podcasts: Lex Fridman, Practical AI, Software Engineering Daily",
    ],
    not_doing: [
      "Accepting meetings that could have been an email",
      "Writing models without first understanding the business problem",
      "Adding more dependencies when vanilla JS will do",
    ],
    vibe: "heads-down, shipping things, drinking too much coffee",
  });
}
