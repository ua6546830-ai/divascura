# Sources

Numbered exactly as cited in the DiVascura HealthaCon 2026 pitch deck (Appendix C). The full register, which maps each source to the slide where it is used, is in `DiVascura_Source_Register.pdf`.

| # | Source | Used for | Where in this repo |
|---|---|---|---|
| 1 | International Diabetes Federation. *IDF Diabetes Atlas*, 11th ed., 2025. Pakistan: 31.4% age-standardised prevalence; 34.5 million adults (20–79). https://diabetesatlas.org | Burden of diabetes | Deck slide 2 |
| 2 | World Health Organization. *Hypertension country profile: Pakistan*, 2025. About 42% of adults aged 30–79 have hypertension; about 12% controlled. https://www.who.int | Burden of hypertension | Deck slide 2 |
| 3 | Unger T, et al. 2020 International Society of Hypertension Global Hypertension Practice Guidelines. *Hypertension* 2020;75:1334–1357. | BP categories and the <140/90 target | `lib/clinical/bp.ts`, `lib/agent/knowledge.ts` |
| 4 | American Diabetes Association. *Standards of Care in Diabetes 2025*, Section 6: Glycemic Goals. *Diabetes Care* 2025;48(Suppl 1). | Hypoglycaemia levels, HbA1c target <7% | `lib/clinical/glucose.ts`, `lib/agent/knowledge.ts` |
| 5 | Battelino T, et al. International Consensus on Time in Range. *Diabetes Care* 2019;42(8):1593–1603. | Time in range 70–180 mg/dL (>70%), below range (<4%) | `lib/clinical/glucose.ts` (`timeInRange`) |
| 6 | Tucker KL, et al. Self-monitoring of blood pressure in hypertension: individual patient data meta-analysis. *PLoS Med* 2017;14(9):e1002389. | Evidence that supported home BP monitoring lowers BP | Deck slide 11 |
| 7 | DiVascura MVP: live demo and MIT-licensed source code. https://github.com/ua6546830-ai/divascura (December 2026). | What is built | This repository |
| 8 | PharmEvo (Pvt.) Ltd. Product pages (Galvecta, Inosita, Avsar), Product Portfolio 2025, corporate brochure; ITREE values, PharmEvo newsletter. https://pharmevo.biz | Portfolio context and values | Deck slide 13 |
| 9 | International Center for Chemical and Biological Sciences, University of Karachi. https://iccs.edu | Institutional context | Deck slide 14 |
| 10 | HealthaCon 2026 theme, as supplied by the presenter. healthacon.pharmevo.biz | Event theme | Deck slide 18 |

Additional formula used in the code:
- **GMI (glucose management indicator)** = 3.31 + 0.02392 × mean glucose (mg/dL). Source: Bergenstal RM, et al. *Diabetes Care* 2018;41(11):2275–2280. Used in `lib/clinical/glucose.ts`.

## Notes
- Figures 1 and 2 were checked against search results that cite the official documents. Confirm them against the IDF and WHO originals before presenting.
- The applicant chose the ITREE wording used here (Integrity, Trust, Respect, Ethics, Excellence). A PharmEvo newsletter lists Integrity, Teamwork, Respect, Excellence, Empathy.
- Product and institution names are used descriptively. No endorsement, partnership or device API access is claimed.
- The thresholds in this MVP have not yet been reviewed by a clinician, and the MVP is not a medical device.
