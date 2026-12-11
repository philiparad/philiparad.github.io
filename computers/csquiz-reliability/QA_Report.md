# DeepTutor CS Quiz — completion and email reliability
**DRAFT — NOT VERIFIED FOR RELEASE / BLOCKED**
 
Baseline main: 4ba028c448a188d8ed0dbdb8a188710fc8990df8. Tested candidate commit: eaf7f94681d6c26dad4f4516718f26682a1098dc. Main observed at report creation: 4ba028c448a188d8ed0dbdb8a188710fc8990df8. All 18 listed quiz blobs verified against the branch tree after testing. These are Git blob SHA identifiers, not SHA-256 file digests.

## Scope
Identified via recursive repository inventory and inspection of assessment engine, quiz-data and EmailJS markers. Four arrays, ten binary-tree, three complexity and one recursion quiz. Older linked-list, queue and matrices practice files and other nonmatching quiz engines were inspected but excluded: no matching DeepTutor assessment/EmailJS engine. No new quiz was published. The locally created Matrices reliability revision was not identified on main as an equivalent existing assessment file; it remains separate.

## Changes
- Visible finish control; unfinished questions navigate to first missing response; explicit abstention without points; normal selection and abstention mutually exclusive.
- Exact-set scoring and embedded bank remain unchanged, as do original EmailJS identifiers and student URL paths. Existing storage keys retained. Existing valid sessions preserved; older sessions normalize missing abstention property.
- Result page precedes email; optional invalid automatic-email settings cannot block quiz start. Failed automatic send retains identity and consent in memory.
- Email before review; retry after definitive rejection; timeout race after 15 seconds even if transport ignores abort; uncertain delivery confirmation; no bypass of same-origin lock or durable ledger; duplicate handling.
- Manual report copy, text/JSON export and mail composer; user enters recipient manually. No live email sent. API acceptance does not prove inbox delivery.
- Accessible in-page fallback confirmation if native dialog fails. 
- Guarded migration spec and mocked regression retained for reuse.

## Actual regression results
26 editions; 628 question instances; 10640 exact-set subset scoring assertions; 1242 modeled flow assertions. All passed in JS execution with simulated DOM, local storage, Web Locks, dialogs, timers and transport. All 18 application scripts parsed with JavaScript Function constructor. Original bank script, scoring implementation and EmailJS config compared textually before each commit and unchanged. No displayed C#/Java code was executed. 

| Quiz (under computers/) | Tested Git blob SHA | Editions | Question instances | Scoring | Flow |
|---|---|---:|---:|---:|---:|
| Arrays/Array_Quiz_001.html | 709116016d88df716c8a2ea701c0f13afa2543ca | 2 | 50 | 800 | 98 |
| Arrays/Array_Quiz_002.html | f2b78a386b12adce2485b69cf69bd63569a140ca | 2 | 50 | 800 | 98 |
| Arrays/Array_Quiz_003.html | 002f4da3a476f8412905559fa31c4507f04f3d26 | 2 | 50 | 800 | 98 |
| Arrays/Array_Quiz_004.html | d6e1ab051c005a8e170f14cc0c04b91d54b45ca1 | 2 | 50 | 800 | 98 |
| binaryTrees/Quiz001.html | 8286b9a30a2da345a8e680bb10d8780cf783f93e | 1 | 20 | 384 | 43 |
| binaryTrees/Quiz002.html | ff60f346ecfca75abf98665dd2c7873108a69fe6 | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz003.html | 959cd51a86c376b2f06fb3038fbff3f1aa52ed2f | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz004.html | 6d1a762f00097ef9cb9dc8f5eadc47354b29b145 | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz005.html | 56f9f978e028fb59765111283bcb5f7a5ac0c8e3 | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz006.html | e9c215b0e3e554163b7a13b7cb58e1346b9f2088 | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz007.html | 63726d5bee4041ea8dc9df91a76e1303c472715d | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz008.html | 7268de3cbcb255a23db0ff8b8d691adbd1e9fdca | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz009.html | ceee067b6369bbeb74da3e18bf08b709df89ee06 | 1 | 20 | 320 | 43 |
| binaryTrees/Quiz010.html | 25f0e6dde08cca106576efcde9704fe97ea03233 | 1 | 40 | 1168 | 63 |
| complexity/Quiz_Complexity_001.html | c3a56f2d0a691a9ab1349862291e112870868501 | 2 | 48 | 768 | 96 |
| complexity/Quiz_Complexity_002.html | c3f1a5126f865c62cd97e4c95ad64bbea655ac83 | 2 | 60 | 960 | 108 |
| complexity/Quiz_Complexity_003.html | 72aa62aa6b973b78c66e24bb5706ce6d3212fe02 | 2 | 60 | 960 | 108 |
| recursion/Recursion_Quiz_001.html | df480590a94913a8c34df2b1f01a1df20be5c89c | 2 | 40 | 640 | 88 |

## Open gates
- Browser tests on exact GitHub bytes at 1920/1366/768/390/320; real HTTP-origin local storage and locks, keyboard/focus/accessibility and individual visual reviews; native A4 and external dependencies; full generic QA and exact-candidate SHA-256 binding.
- Native C#/Java verification of preexisting executable educational snippets requires authorized isolated environment and actual toolchains; not performed. Question banks unchanged does not waive release gates.
- Live Gmail receipt not tested; no real email sent. No deployment or merge. Direct local git access failed DNS resolution for github.com, so repository updates/JS checks used the authorized GitHub connector. No GitHub Actions manually dispatched.
- Mock regression is NOT a browser or release verification result. Retain BLOCKED until all applicable gates pass.
