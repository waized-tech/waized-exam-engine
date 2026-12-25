# Waized exam engine: setup guide

## 1. GitHub (repo waized-tech/waized-exam-engine, must be Public)
1. Open the repo, click Add file > Upload files.
2. Drag in `engine.js` and the `data` folder (4 JSON files). Commit changes.
3. Click Releases > Create a new release. Tag: `v1`. Title: v1. Publish.
   (The Blogger pages load `...@v1/engine.js`. To change the engine later, upload the new file and publish tag `v2`, then change `@v1` to `@v2` in the stub pages, or delete and re-create the `v1` tag; jsDelivr caches for up to 12 hours.)
4. Check: open https://cdn.jsdelivr.net/gh/waized-tech/waized-exam-engine@v1/engine.js, you should see code.

## 2. Firebase (project waized-exam-prep)
1. Build > Authentication > Sign-in method: turn ON **Anonymous** (Google and Email link already on).
2. Authentication > Settings > Authorized domains: add `waized.com.ng` and `www.waized.com.ng` (and `waized.blogspot.com` if you use it).
3. Build > Firestore Database > Rules: open `firestore.rules` (admin email already set to waizedtechnologies@gmail.com), paste the whole file, click Publish.

## 3. Blogger pages
1. New page, HTML view, paste `ican-exam-prep.html`, set permalink `ican-exam-prep`, publish.
2. New page for admin, paste `ican-exam-prep-admin.html`, permalink `ican-exam-prep-admin`. Do not link it anywhere.

## 4. Load the questions
1. Open `/p/ican-exam-prep-admin.html`, Sign in with Google (the admin account).
2. For each paper: pick the paper, click "Load starter set from GitHub" (or choose a JSON file), then Publish to Firestore.
3. Open the public page in a private window: the "sample set" notice should be gone.

## Adding questions
Edit the JSON in `data/` (same format), upload, then re-import on the admin page. Each paper now has 25+ MCQs and 6 written questions, so the full-paper simulator works for all four Foundation papers.

## Limits (free Spark plan)
About 50,000 reads and 20,000 writes per day. The engine reads the bank in 25-question chunks and caches it on each device, so this supports a good number of daily students.

## Skills level update (release v3)
1. Upload the new `engine.js` and the six new files `ican-fr.json`, `ican-aaf.json`, `ican-tax.json`, `ican-pm.json`, `ican-fm.json`, `ican-psaf.json` into the repo's `data/` folder (and replace the four Foundation files if they changed). Commit.
2. Publish a release tagged `v3`.
3. In both Blogger pages, make sure the script line ends `@v3/engine.js` (new page code is in this zip).
4. Admin page: for each of the six new papers pick the paper, choose the matching file from your computer, check the message, Publish to Firestore.
5. Tutor review: every Taxation question and many Audit/Public Sector questions are flagged `review` and show a notice to students until a subject tutor checks them.

## Professional level update (release v4)
Same steps as the Skills update, with tag `v4` and `@v4` in both Blogger pages. Upload the four new files `ican-sbr.json`, `ican-aaaf.json`, `ican-sfm.json`, `ican-atax.json` into `data/`, publish release `v4`, then import the four papers on the admin page. The Case Study paper is not included yet. All Professional questions show a tutor-review notice until you remove the `review` flag.

## Case Study update (release v5)
Upload the new `engine.js` and `data/ican-cs.json`, publish release `v5`, change `@v4` to `@v5` in both Blogger pages, then import the Case Study paper on the admin page. The practice case (Harmattan Foods Limited) is original and invented, flagged for tutor review. More cases can be added in `src/prof_cs.py`.

## More Case Study cases (release v6)
`data/ican-cs.json` now holds four cases: Harmattan Foods (packaged foods), Rimfield Agro-Processors (agriculture), Savannah Crest Schools (education) and Eleyele Freight and Logistics (logistics). Upload the new `data/ican-cs.json`, publish release `v6`, change `@v5` to `@v6` in both Blogger pages, then re-import the Case Study paper on the admin page (the import replaces the old bank for that paper). All cases are original, invented and flagged for tutor review.

## ANAN PEA and the exam prep hub (release v7)
1. Upload the new `engine.js` and the seven new files `data/anan-itb.json`, `anan-ffm.json`, `anan-ed.json`, `anan-aas.json`, `anan-cr.json`, `anan-eog.json`, `anan-pvea.json` into the repo's `data/` folder. Publish release `v7`.
2. Blogger pages: `anan-exam-prep.html` (permalink `anan-exam-prep`), `anan-exam-prep-admin.html` (permalink `anan-exam-prep-admin`, never linked), and `exam-prep-hub.html` (permalink `exam-prep`). Replace the ICAN page and ICAN admin page with the new copies so all say `@v7`; the ICAN page now has the Home > Exam Prep > ICAN breadcrumb and links to the hub.
3. Add `Disallow: /p/anan-exam-prep-admin.html` to the custom robots.txt.
4. Admin: open `/p/anan-exam-prep-admin.html`, sign in, and for each of the seven papers choose the matching file and Publish. (The Firestore rules need no change.)
5. All ANAN questions are flagged for tutor review. ANAN's official question format, duration and pass mark were not confirmed, so the page says the layout is a practice format and the pass mark is shown as a "practice benchmark" (50%). Edit `official: false` and the `fmt` values in `engine.js` once ANAN confirms them.
Search title and description are in `mk_pages.py`; run `python3 mk_pages.py` to regenerate the pages.

## ANAN PEB (release v8)
Adds the seven PEB papers: Advanced Corporate Reporting, Advanced Taxation, Advanced Management Accounting, Corporate Law, Forensic Accounting, Public Sector Accounting and Finance, Corporate Governance. Follow the v7 steps with tag `v8` and `@v8` in all Blogger pages, upload the new `engine.js` and the seven new files `data/anan-acr.json`, `anan-atx.json`, `anan-ama.json`, `anan-cl.json`, `anan-fora.json`, `anan-psaf.json`, `anan-cg.json` into `data/`, then import each on the ANAN admin page. The Advanced Taxation questions state every rate and rule inside the question because Nigerian tax law changed; tutors should still review them. If you already published v7, use v8 for everything (do not mix tags).

## ACCA Applied Knowledge (release v9)
Adds ACCA BT, MA and FA (a new objective-test format: 50 MCQs in 2 hours, no written questions) and updates the hub. Use tag `v9` everywhere (all five existing pages plus the two new ACCA pages must say `@v9`). Upload `engine.js` and `data/acca-bt.json`, `acca-ma.json`, `acca-fa.json` into `data/`, publish `v9`, create Blogger pages `acca-exam-prep` and `acca-exam-prep-admin` (never linked; add `Disallow: /p/acca-exam-prep-admin.html` to robots.txt), replace the hub, ICAN and ANAN pages and their admin pages with the new copies, then import the three papers on the ACCA admin page. All questions are flagged for tutor review. ACCA's official format and pass mark were not confirmed from an ACCA page, so the page says the 50-question, 2-hour layout is a practice format. ACCA is moving to a new qualification structure from 2027; the page tells students to check ACCA.

## ACCA Applied Skills (release v10)
Adds ACCA Applied Skills FR, PM, FM and AA (practice format: 15 MCQs of 2 marks + three compulsory written questions of 30, 20 and 20 marks, 15 minutes reading and 3 hours) and a new format in `engine.js`. LW and TX are not included (regional variants). Use tag `v10` in every page (all pages in this zip say `@v10`). Upload `engine.js` and `data/acca-fr.json`, `acca-pm.json`, `acca-fm.json`, `acca-aa.json`, publish `v10`, replace the ACCA, ACCA admin, hub, ICAN, ICAN admin, ANAN and ANAN admin pages, then import the four new papers on the ACCA admin page. All questions are flagged for tutor review.

## ACCA Strategic Professional (release v11)
Adds ACCA Strategic Business Leader (SBL, 2 original cases, 3 h 15 min, 100 marks with 20 professional-skills marks) and the written papers SBR, AFM, APM and AAA (practice format: one compulsory 50-mark question and two compulsory 25-mark questions, 15 minutes reading and 3 hours; 6 questions per paper). ATX and the other options are not included. Use tag `v11` in every page (all pages in this zip say `@v11`). Upload `engine.js` and `data/acca-sbr.json`, `acca-afm.json`, `acca-apm.json`, `acca-aaa.json`, `acca-sbl.json`, publish `v11`, replace the ACCA, ACCA admin, hub, ICAN, ICAN admin, ANAN and ANAN admin pages, then import the five new papers on the ACCA admin page. All questions are flagged for tutor review. The engine also fixes the Strategic Professional card text and uses "practice format" wording for non-official bodies on case papers.

## ACCA LW, TX and ATX (release v12)
Adds ACCA Corporate and Business Law (LW Global, 68 MCQs + 6 written), Taxation (TX UK, 81 MCQs + 6 written) and Advanced Taxation (ATX UK, 6 written: two 50-mark and four 25-mark). ACCA lists no Nigeria version of these papers; Nigerian candidates sit LW Global and TX/ATX UK. Every tax question states its rates, allowances and thresholds inside the question as assumptions, and LW cites no statutes. Use tag `v12` in every page (all pages in this zip say `@v12`). Upload `engine.js` and `data/acca-lw.json`, `acca-tx.json`, `acca-atx.json`, publish `v12`, replace the ACCA, ACCA admin, hub, ICAN, ICAN admin, ANAN and ANAN admin pages, then import the three new papers on the ACCA admin page. All questions are flagged for tutor review. The new 2027 Strategic Professional options are not included.
