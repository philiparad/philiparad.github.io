/* Original V23 proof practice data; see data/v23_practice.json. */
window.GEO_V23_PRACTICE_DATA = [{"id":"V23-P01","unit":"L01","title":"זוויות בקודקוד משותף","given":"הישרים AB ו-CD נחתכים בנקודה O. ∠AOC = 65°.","goal":"חשבו את ∠BOC ואת ∠BOD.","theorems":[1,2],"steps":[{"claim":"∠AOC + ∠BOC = 180°","reason":"זוויות צמודות על ישר (1)","wrongClaims":["∠AOC + ∠BOC = 90°","∠BOC = ∠AOC"],"wrongReasons":["זוויות בסיס במשולש שווה שוקיים","זוויות מתאימות בין מקבילים"],"detail":"זוויות צמודות על ישר (1)"},{"claim":"∠BOC = 115°","reason":"חיסור: 180° − 65° = 115°","wrongClaims":["∠BOC = 65°","∠BOC = 25°"],"wrongReasons":["חיבור 180° ו-65°","חיסור 65° מ-90°"],"detail":"חיסור: 180° − 65° = 115°","claimHint":"חסרו את הזווית הנתונה מ־180°."},{"claim":"∠BOD = 65°","reason":"זוויות קודקודיות שוות (2)","wrongClaims":["∠BOD = 115°","∠BOD = 25°"],"wrongReasons":["סכום זוויות במשולש","זוויות חד-צדדיות בין מקבילים"],"detail":"זוויות קודקודיות שוות (2)"}],"diagram":{"points":{"A":[3,0],"B":[-3,0],"C":[1.2678547852220983,2.7189233611099497],"D":[-1.2678547852220983,-2.7189233611099497],"O":[0,0]},"edges":["AB","CD"],"circles":[]},"orderDependencies":[[],[0],[]]},{"id":"V23-P02","unit":"L01","title":"הוכחת מקבילות","given":"שני ישרים a ו-b נחתכים בידי ישר t. נתון שזוג זוויות חד-צדדיות פנימיות הוא 112° ו-68°.","goal":"הוכיחו ש-a מקביל ל-b.","theorems":[7],"steps":[{"claim":"112° + 68° = 180°","reason":"חיבור הנתונים המספריים","wrongClaims":["112° + 68° = 90°","112° = 68°"],"wrongReasons":["משפט פיתגורס","משפט זוויות קודקודיות"],"detail":"חיבור הנתונים המספריים"},{"claim":"a ∥ b","reason":"אם סכום הזוויות החד-צדדיות הפנימיות 180°, הישרים מקבילים (7)","wrongClaims":["a ⟂ b","a ו-b מוכרחים להיחתך"],"wrongReasons":["כל שתי זוויות קודקודיות שוות","אם שני ישרים מקבילים זוויות מתאימות שוות (הכיוון הישיר)"],"detail":"אם סכום הזוויות החד-צדדיות הפנימיות 180°, הישרים מקבילים (7)"}],"diagram":null,"orderDependencies":[[],[0]]},{"id":"V23-P03","unit":"L02","title":"זווית חיצונית במשולש","given":"במשולש ABC נתון ∠A=42°, ∠B=68°. הנקודה D על המשך BC מעבר ל-C.","goal":"חשבו את ∠ACB ואת ∠ACD.","theorems":[9,1,10],"steps":[{"claim":"∠A + ∠B + ∠ACB = 180°","reason":"סכום זוויות פנימיות במשולש (9)","wrongClaims":["∠A + ∠B + ∠ACB = 360°","∠ACB = 42°"],"wrongReasons":["סכום זוויות במרובע","זוויות בסיס שוות ללא נתון שוויון"],"detail":"סכום זוויות פנימיות במשולש (9)"},{"claim":"∠ACB = 70°","reason":"180° − 42° − 68° = 70°","wrongClaims":["∠ACB = 110°","∠ACB = 68°"],"wrongReasons":["180° − 42° = 138°","חיבור שתי הזוויות הנתונות"],"detail":"180° − 42° − 68° = 70°","claimHint":"חסרו את שתי הזוויות הנתונות מ־180°."},{"claim":"∠ACD = 110°","reason":"זוויות צמודות משלימות ל-180° (1); לחלופין 42°+68° לפי (10)","wrongClaims":["∠ACD = 70°","∠ACD = 42°"],"wrongReasons":["שוויון זוויות קודקודיות","זוויות צמודות משלימות ל-90°"],"detail":"זוויות צמודות משלימות ל-180° (1); לחלופין 42°+68° לפי (10)"}],"diagram":{"points":{"A":[1.6492552814970647,4.082050065160778],"B":[0,0],"C":[3.135,0],"D":[4.6,0]},"edges":["AB","AC","BD"],"circles":[]},"orderDependencies":[[],[0],[]]},{"id":"V23-P04","unit":"L02","title":"זיהוי משולש שווה שוקיים","given":"במשולש DEF נתון ∠D = 48° ו-∠E = 84°.","goal":"הוכיחו ש-DE = EF.","theorems":[9,12],"steps":[{"claim":"∠F = 48°","reason":"סכום זוויות במשולש (9): 180°−48°−84°","wrongClaims":["∠F = 96°","∠F = 84°"],"wrongReasons":["זוויות נגדיות במקבילית שוות","סכום זוויות במרובע"],"detail":"סכום זוויות במשולש (9): 180°−48°−84°"},{"claim":"DE = EF","reason":"מול זוויות שוות במשולש נמצאות צלעות שוות (12)","wrongClaims":["DF = EF","DE = DF"],"wrongReasons":["מול זווית גדולה נמצאת צלע קטנה","משפט חפיפת צ.צ.צ. ללא שני משולשים"],"detail":"מול זוויות שוות במשולש נמצאות צלעות שוות (12)"}],"diagram":null,"orderDependencies":[[],[0]]},{"id":"V23-P05","unit":"L03","title":"חפיפה צלע–זווית–צלע","given":"במשולשים ABC ו-DEF נתון AB=DE, AC=DF, ∠BAC=∠EDF.","goal":"הוכיחו ש-BC=EF.","theorems":[16],"steps":[{"claim":"△ABC ≅ △DEF","reason":"שתי צלעות והזווית הכלואה ביניהן שוות בהתאמה (16)","wrongClaims":["△ABC ≅ △DFE","המשולשים בהכרח ישרי זווית"],"wrongReasons":["זווית–זווית–זווית היא משפט חפיפה","צלע אחת שווה מספיקה לחפיפה"],"detail":"שתי צלעות והזווית הכלואה ביניהן שוות בהתאמה (16)"},{"claim":"BC = EF","reason":"צלעות מתאימות במשולשים חופפים שוות","wrongClaims":["BC = DE","BC = 2EF"],"wrongReasons":["צלעות מתאימות בדמיון אינן שומרות על יחס","זוויות מתאימות במשולשים חופפים שוות"],"detail":"צלעות מתאימות במשולשים חופפים שוות"}],"diagram":{"points":{"A":[0,2.5],"B":[-2,0],"C":[0.9,0],"D":[5,2.5],"E":[3,0],"F":[5.9,0]},"edges":["AB","BC","CA","DE","EF","FD"],"circles":[]},"orderDependencies":[[],[0]]},{"id":"V23-P06","unit":"L03","title":"גובה וחוצה זווית","given":"במשולש ABC הנקודה D בתוך BC. נתון AD ⟂ BC ו-∠BAD=∠DAC.","goal":"הוכיחו ש-AB=AC.","theorems":[17,23],"steps":[{"claim":"∠ADB = ∠ADC = 90°","reason":"הגדרת אנך","wrongClaims":["∠ADB = ∠ADC = 45°","∠ADB + ∠ADC = 90°"],"wrongReasons":["חוצה זווית תמיד יוצר 90° בקודקוד הראש","זוויות מתחלפות בין מקבילים"],"detail":"הגדרת אנך"},{"claim":"△ABD ≅ △ACD","reason":"ז.צ.ז. (17): AD משותפת והזוויות משני צדדיה שוות","wrongClaims":["△ABD ≅ △CAD","AD=BC בהכרח"],"wrongReasons":["צ.צ.צ. בלי שלושה זוגות צלעות","ז.ז.ז. כמשפט חפיפה"],"detail":"ז.צ.ז. (17): AD משותפת והזוויות משני צדדיה שוות"},{"claim":"AB = AC","reason":"צלעות מתאימות במשולשים חופפים שוות; זהו גם תוכן משפט (23)","wrongClaims":["AB = AD","AB = 2AC"],"wrongReasons":["זוויות קודקודיות","הגדרת תיכון"],"detail":"צלעות מתאימות במשולשים חופפים שוות; זהו גם תוכן משפט (23)"}],"diagram":null,"orderDependencies":[[],[0],[]]},{"id":"V23-P07","unit":"L04","title":"דלתון וציר הסימטריה","given":"בדלתון קמור ABCD נתון AB=AD, CB=CD. האלכסונים נחתכים ב-O, ו-BD=12.","goal":"הוכיחו ש-AO מאונך ל-BD וחשבו BO.","theorems":[27,28],"steps":[{"claim":"AC ⟂ BD","reason":"האלכסון הראשי בדלתון מאונך לאלכסון המשנה (28)","wrongClaims":["AC ∥ BD","AC=BD בהכרח"],"wrongReasons":["כל שני אלכסונים במרובע מאונכים","כל אלכסוני מלבן מאונכים"],"detail":"האלכסון הראשי בדלתון מאונך לאלכסון המשנה (28)"},{"claim":"AO ⟂ BD","reason":"AO נמצא על הישר AC והאנכיות נשמרת","wrongClaims":["AO ∥ BD","AO=BD בהכרח"],"wrongReasons":["הגדרת חוצה זווית","משפט תאלס ללא מקבילים"],"detail":"AO נמצא על הישר AC והאנכיות נשמרת"},{"claim":"BO = OD = 6","reason":"האלכסון הראשי חוצה את אלכסון המשנה (27), לכן 12/2","wrongClaims":["BO = 12","BO = OD = 3"],"wrongReasons":["שני אלכסוני דלתון חוצים תמיד זה את זה","סכום זוויות במשולש"],"detail":"האלכסון הראשי חוצה את אלכסון המשנה (27), לכן 12/2"}],"diagram":{"points":{"A":[0,4],"B":[-6,0],"C":[0,-2],"D":[6,0],"O":[0,0]},"edges":["AB","BC","CD","DA","AC","BD"],"circles":[]},"orderDependencies":[[],[0],[]]},{"id":"V23-P08","unit":"L04","title":"האם ניתן לבנות משולש?","given":"מבקשים לבנות משולש שצלעותיו באורכים 4, 7 ו-12 ס״מ.","goal":"הוכיחו שלא קיים משולש כזה.","theorems":[32],"steps":[{"claim":"4 + 7 = 11 < 12","reason":"חיבור והשוואת אורכים","wrongClaims":["4 + 7 > 12","4 + 7 = 12"],"wrongReasons":["12 − 7 = 5 מוכיח קיום","כל צלע חייבת להיות שווה לסכום האחרות"],"detail":"חיבור והשוואת אורכים"},{"claim":"לא קיים משולש בעל האורכים הנתונים","reason":"אי-שוויון המשולש (32) מחייב שסכום כל שתי צלעות גדול מהשלישית","wrongClaims":["קיים משולש ישר זווית","קיים משולש שווה שוקיים"],"wrongReasons":["תנאי חפיפת צ.צ.צ. מבטיח קיום ללא תנאים","סכום הזוויות במשולש מתיר כל אורכים"],"detail":"אי-שוויון המשולש (32) מחייב שסכום כל שתי צלעות גדול מהשלישית"}],"diagram":null,"orderDependencies":[[],[0]]},{"id":"V23-P09","unit":"L05","title":"משולש 30°–60°–90°","given":"במשולש ABC נתון ∠C=90°, ∠A=30°, AB=14 ס״מ.","goal":"מצאו את ∠B ואת BC.","theorems":[9,37],"steps":[{"claim":"∠B = 60°","reason":"סכום זוויות במשולש (9): 180°−90°−30°","wrongClaims":["∠B = 30°","∠B = 90°"],"wrongReasons":["זוויות בסיס שוות ללא נתון","סכום זוויות במרובע"],"detail":"סכום זוויות במשולש (9): 180°−90°−30°"},{"claim":"BC = AB/2 = 7","reason":"הניצב מול 30° שווה למחצית היתר (37)","wrongClaims":["BC = 14","BC = 28"],"wrongReasons":["התיכון ליתר שווה למחציתו (אין תיכון כאן)","בכל משולש ישר זווית כל ניצב חצי יתר"],"detail":"הניצב מול 30° שווה למחצית היתר (37)"}],"diagram":{"points":{"C":[0,0],"A":[12.12435565298214,0],"B":[0,7]},"edges":["AB","BC","CA"],"circles":[]},"orderDependencies":[[],[]]},{"id":"V23-P10","unit":"L05","title":"תיכון באורך מחצית הצלע","given":"במשולש XYZ, M אמצע YZ. נתונים YZ=18 ס״מ ו-XM=9 ס״מ.","goal":"הוכיחו ש-∠YXZ=90°.","theorems":[40],"steps":[{"claim":"XM = YZ/2","reason":"הצבת האורכים: 18/2=9","wrongClaims":["XM = YZ","XM = 2YZ"],"wrongReasons":["משפט פיתגורס ללא זווית ישרה או אורכים מתאימים","משפט זוויות בסיס"],"detail":"הצבת האורכים: 18/2=9"},{"claim":"∠YXZ = 90°","reason":"אם תיכון שווה למחצית הצלע שאותה הוא חוצה, המשולש ישר זווית מול הצלע (40)","wrongClaims":["∠XYZ = 90°","∠XZY = 90°"],"wrongReasons":["המשפט הישיר: במשולש ישר זווית חצי היתר (39), ללא נתון על זווית ישרה","משפט זוויות צמודות"],"detail":"אם תיכון שווה למחצית הצלע שאותה הוא חוצה, המשולש ישר זווית מול הצלע (40)"}],"diagram":null,"orderDependencies":[[],[0]]},{"id":"V23-P11","unit":"L06","title":"מאלכסונים למקבילית ולמלבן","given":"במרובע קמור ABCD האלכסונים AC ו-BD נפגשים ב-M. נתון AM=MC, BM=MD ו-AC=BD.","goal":"הוכיחו שהמרובע הוא מלבן.","theorems":[49,55],"steps":[{"claim":"האלכסונים חוצים זה את זה","reason":"M הוא אמצע כל אחד משני האלכסונים לפי שוויון חצאיו","wrongClaims":["האלכסונים בהכרח מאונכים","האלכסונים מקבילים"],"wrongReasons":["כל אלכסוני מרובע חוצים זה את זה","משפט פיתגורס"],"detail":"M הוא אמצע כל אחד משני האלכסונים לפי שוויון חצאיו"},{"claim":"ABCD מקבילית","reason":"מרובע שאלכסוניו חוצים זה את זה הוא מקבילית (49)","wrongClaims":["ABCD בהכרח מעוין","ABCD דלתון לאו דווקא מקבילית"],"wrongReasons":["אלכסונים שווים בלבד מבטיחים מקבילית","משפט תכונת אלכסוני מקבילית בכיוון הישיר בלבד"],"detail":"מרובע שאלכסוניו חוצים זה את זה הוא מקבילית (49)"},{"claim":"ABCD מלבן","reason":"מקבילית בעלת אלכסונים שווים היא מלבן (55)","wrongClaims":["ABCD בהכרח ריבוע","ABCD בהכרח מעוין"],"wrongReasons":["אלכסונים מאונכים במקבילית גוררים מעוין","אלכסונים שווים בכל מרובע גוררים ריבוע"],"detail":"מקבילית בעלת אלכסונים שווים היא מלבן (55)"}],"diagram":{"points":{"A":[-4,2],"B":[4,2],"C":[4,-2],"D":[-4,-2],"M":[0,0]},"edges":["AB","BC","CD","DA","AC","BD"],"circles":[]},"orderDependencies":[[],[0],[1]]},{"id":"V23-P12","unit":"L06","title":"זוויות במקבילית","given":"במקבילית EFGH נתון ∠E=73°.","goal":"חשבו ∠F ואת ∠G.","theorems":[44,42],"steps":[{"claim":"∠F = 107°","reason":"זוויות סמוכות במקבילית משלימות ל-180° (44)","wrongClaims":["∠F = 73°","∠F = 17°"],"wrongReasons":["כל זוויות המקבילית שוות","זוויות סמוכות משלימות ל-90°"],"detail":"זוויות סמוכות במקבילית משלימות ל-180° (44)"},{"claim":"∠G = 73°","reason":"זוויות נגדיות במקבילית שוות (42)","wrongClaims":["∠G = 107°","∠G = 17°"],"wrongReasons":["כל זווית נגדית לזווית E משלימה אותה ל-180°","סכום זוויות משולש"],"detail":"זוויות נגדיות במקבילית שוות (42)"}],"diagram":null,"orderDependencies":[[],[]]},{"id":"V23-P13","unit":"L07","title":"מעוין מתוך מקבילית","given":"ABCD מקבילית. נתון AB=BC=8.","goal":"הוכיחו ש-ABCD מעוין ושכל צלעותיו באורך 8.","theorems":[43,63,56],"steps":[{"claim":"ABCD מעוין","reason":"מקבילית בעלת שתי צלעות סמוכות שוות היא מעוין (63)","wrongClaims":["ABCD בהכרח מלבן","ABCD בהכרח ריבוע"],"wrongReasons":["כל מקבילית היא מעוין","אלכסונים שווים במקבילית גוררים מעוין"],"detail":"מקבילית בעלת שתי צלעות סמוכות שוות היא מעוין (63)"},{"claim":"AB=BC=CD=DA=8","reason":"כל צלעות המעוין שוות (56)","wrongClaims":["CD=DA=16","CD ו-DA מוכרחות להיות באורכים שונים"],"wrongReasons":["אלכסוני מעוין תמיד שווים","זוויות נגדיות שוות"],"detail":"כל צלעות המעוין שוות (56)"}],"diagram":{"points":{"A":[-6.4,0],"B":[0,4.8],"C":[6.4,0],"D":[0,-4.8]},"edges":["AB","BC","CD","DA"],"circles":[]},"orderDependencies":[[],[0]]},{"id":"V23-P14","unit":"L07","title":"אלכסוני מעוין","given":"PQRS הוא מעוין, ∠P=116°. האלכסון PR מצויר.","goal":"חשבו ∠QPR ואת ∠R.","theorems":[60,57],"steps":[{"claim":"∠QPR = 58°","reason":"האלכסון PR חוצה את זווית P (60): 116°/2","wrongClaims":["∠QPR = 116°","∠QPR = 64°"],"wrongReasons":["כל זווית במעוין ישרה","אלכסונים תמיד חוצים צלעות"],"detail":"האלכסון PR חוצה את זווית P (60): 116°/2"},{"claim":"∠R = 116°","reason":"זוויות נגדיות במעוין שוות (57)","wrongClaims":["∠R = 58°","∠R = 64°"],"wrongReasons":["אלכסוני מעוין שווים","סכום זוויות צמודות הוא 90°"],"detail":"זוויות נגדיות במעוין שוות (57)"}],"diagram":null,"orderDependencies":[[],[]]},{"id":"V23-P15","unit":"L08","title":"ממקבילית לריבוע","given":"ABCD מקבילית; האלכסונים שווים ומאונכים זה לזה.","goal":"הוכיחו ש-ABCD ריבוע.","theorems":[55,78,75],"steps":[{"claim":"ABCD מלבן","reason":"מקבילית בעלת אלכסונים שווים היא מלבן (55)","wrongClaims":["ABCD טרפז שאינו מקבילית","ABCD מחויב להיות מעוין מכל זוג אלכסונים שווים בלבד"],"wrongReasons":["כל מקבילית היא מלבן","כל מרובע בעל אלכסונים שווים הוא ריבוע"],"detail":"מקבילית בעלת אלכסונים שווים היא מלבן (55)"},{"claim":"ABCD ריבוע","reason":"מלבן שאלכסוניו מאונכים הוא ריבוע (78); אפשר גם לצטט (75) ישירות","wrongClaims":["ABCD אינו מעוין","ABCD ריבוע רק אם אורך אלכסונו 1"],"wrongReasons":["כל מלבן הוא ריבוע","כל מרובע בעל אלכסונים שווים הוא ריבוע"],"detail":"מלבן שאלכסוניו מאונכים הוא ריבוע (78); אפשר גם לצטט (75) ישירות"}],"diagram":{"points":{"A":[-2,2],"B":[2,2],"C":[2,-2],"D":[-2,-2]},"edges":["AB","BC","CD","DA","AC","BD"],"circles":[]},"orderDependencies":[[],[]]},{"id":"V23-P16","unit":"L08","title":"ריבוע ואלכסון","given":"EFGH ריבוע שצלעו 6 ס״מ.","goal":"חשבו את EG ואת FH.","theorems":[66,123,69],"steps":[{"claim":"EG² = 6² + 6² = 72","reason":"משפט פיתגורס (123) במשולש ישר הזווית EFG (66)","wrongClaims":["EG² = 36","EG² = 12"],"wrongReasons":["משפט קטע אמצעים ללא אמצעים","סכום צלעות במשולש"],"detail":"משפט פיתגורס (123) במשולש ישר הזווית EFG (66)"},{"claim":"EG = 6√2","reason":"שורש חיובי של 72 כי EG אורך","wrongClaims":["EG = 72","EG = −6√2"],"wrongReasons":["ריבוע 72","חיבור שורשים 6+6"],"detail":"שורש חיובי של 72 כי EG אורך"},{"claim":"FH = EG = 6√2","reason":"אלכסוני ריבוע שווים (69)","wrongClaims":["FH = 12","FH = 3√2"],"wrongReasons":["אלכסוני ריבוע מאונכים ולכן אורכם 90","כל אלכסון שווה למחצית הצלע"],"detail":"אלכסוני ריבוע שווים (69)"}],"diagram":null,"orderDependencies":[[],[0],[1]]},{"id":"V23-P17","unit":"L09","title":"קטע אמצעים","given":"במשולש ABC נתון ש-D אמצע AB ו-E אמצע AC, BC=18.","goal":"הוכיחו DE ∥ BC ומצאו DE.","theorems":[87],"steps":[{"claim":"DE ∥ BC","reason":"הקטע המחבר אמצעי שתי צלעות במשולש מקביל לצלע השלישית (87)","wrongClaims":["DE ⟂ BC","DE = BC בהכרח"],"wrongReasons":["תכונת אלכסוני מלבן","משפט תיכון ליתר ללא זווית ישרה"],"detail":"הקטע המחבר אמצעי שתי צלעות במשולש מקביל לצלע השלישית (87)"},{"claim":"DE = 9","reason":"אורך קטע אמצעים חצי הצלע השלישית (87): 18/2","wrongClaims":["DE = 18","DE = 36"],"wrongReasons":["קטע אמצעים בטרפז שווה למחצית סכום בסיסים","משפט משיק ורדיוס"],"detail":"אורך קטע אמצעים חצי הצלע השלישית (87): 18/2"}],"diagram":{"points":{"A":[0,8],"B":[-8,0],"C":[10,0],"D":[-4,4],"E":[5,4]},"edges":["AB","BC","CA","DE"],"circles":[]},"orderDependencies":[[],[]]},{"id":"V23-P18","unit":"L09","title":"מרכז הכובד","given":"במשולש XYZ הנקודה M אמצע YZ. התיכונים נפגשים ב-G, XM=21 ס״מ.","goal":"מצאו XG ואת GM.","theorems":[92],"steps":[{"claim":"XG:GM = 2:1","reason":"מפגש התיכונים מחלק תיכון ביחס 2:1 מן הקודקוד (92)","wrongClaims":["XG:GM = 1:2","XG:GM = 1:1"],"wrongReasons":["התיכון ליתר חצי היתר ללא משולש ישר זווית","מפגש חוצי זוויות הוא מרכז המעגל החסום"],"detail":"מפגש התיכונים מחלק תיכון ביחס 2:1 מן הקודקוד (92)"},{"claim":"GM = 7, XG = 14","reason":"21 נחלק לשלושה חלקים שווים של 7; לקודקוד שני חלקים","wrongClaims":["GM = 14, XG = 7","GM = XG = 10.5"],"wrongReasons":["21 מחולק לשני חלקים שווים","21 מוכפל ב-2"],"detail":"21 נחלק לשלושה חלקים שווים של 7; לקודקוד שני חלקים","claimHint":"חלקו את אורך התיכון לשלושה חלקים שווים; הקטע מהקודקוד מכיל שניים מהם."}],"diagram":null,"orderDependencies":[[],[0]]},{"id":"V23-P19","unit":"L10","title":"מיתרים וזוויות מרכזיות","given":"במעגל שמרכזו O נתונות זוויות מרכזיות ∠AOB=∠COD=80° ומיתרים AB ו-CD.","goal":"הוכיחו AB=CD.","theorems":[96,16],"steps":[{"claim":"OA=OB=OC=OD","reason":"כל הרדיוסים באותו מעגל שווים","wrongClaims":["OA=AB בהכרח","OC=CD בהכרח"],"wrongReasons":["כל מיתר במעגל שווה לרדיוס","כל מיתר במעגל הוא קוטר"],"detail":"כל הרדיוסים באותו מעגל שווים"},{"claim":"△AOB ≅ △COD","reason":"צ.ז.צ. (16): שני רדיוסים והזווית הכלואה שווים בהתאמה","wrongClaims":["△AOB ≅ △OCD","משולשים אלו ישרי זווית"],"wrongReasons":["צלע אחת שווה מספיקה","זווית אחת שווה מספיקה לחפיפה"],"detail":"צ.ז.צ. (16): שני רדיוסים והזווית הכלואה שווים בהתאמה"},{"claim":"AB=CD","reason":"צלעות מתאימות במשולשים חופפים; גם זוויות מרכזיות שוות נשענות על מיתרים שווים (96)","wrongClaims":["AB=OA בהכרח","AB=2CD"],"wrongReasons":["מיתרים שווים בהכרח מאונכים","כל המיתרים שווים לכל הרדיוסים"],"detail":"צלעות מתאימות במשולשים חופפים; גם זוויות מרכזיות שוות נשענות על מיתרים שווים (96)"}],"diagram":{"points":{"O":[0,0],"A":[3,0],"B":[0.5209445330007912,2.954423259036624],"C":[-3,0],"D":[-0.5209445330007912,-2.954423259036624]},"edges":["OA","OB","OC","OD","AB","CD"],"circles":[["O",3]]},"orderDependencies":[[],[0],[]]},{"id":"V23-P20","unit":"L10","title":"משיק מאונך לרדיוס","given":"ישר משיק למעגל בנקודה A. מרכז המעגל O ונקודה P על המשיק מחוץ למעגל. OA=5, AP=12.","goal":"מצאו OP.","theorems":[110,123],"steps":[{"claim":"OA ⟂ AP","reason":"רדיוס למקום ההשקה מאונך למשיק (110)","wrongClaims":["OA ∥ AP","OA=AP"],"wrongReasons":["כל מיתר מאונך לכל משיק","משפט זווית היקפית נשענת על קוטר"],"detail":"רדיוס למקום ההשקה מאונך למשיק (110)"},{"claim":"OP² = 5² + 12² = 169","reason":"משפט פיתגורס (123) במשולש OAP","wrongClaims":["OP² = 17","OP² = 119"],"wrongReasons":["משפט תאלס ללא מקבילים","חיבור אורכי הניצבים ללא ריבוע"],"detail":"משפט פיתגורס (123) במשולש OAP"},{"claim":"OP=13","reason":"שורש חיובי של 169","wrongClaims":["OP=169","OP=−13"],"wrongReasons":["מחלקים 169 ב-2","מכפילים את אורכי הניצבים"],"detail":"שורש חיובי של 169"}],"diagram":null,"orderDependencies":[[],[0],[1]]},{"id":"V23-P21","unit":"L11","title":"מרובע חסום במעגל","given":"ABCD מרובע קמור החסום במעגל. ∠A=108°, ∠B=79°.","goal":"חשבו את ∠C ואת ∠D.","theorems":[117],"steps":[{"claim":"∠C = 72°","reason":"זוויות נגדיות במרובע חסום משלימות ל-180° (117)","wrongClaims":["∠C = 108°","∠C = 79°"],"wrongReasons":["זוויות נגדיות תמיד שוות בכל מרובע","זוויות סמוכות תמיד משלימות במרובע חסום"],"detail":"זוויות נגדיות במרובע חסום משלימות ל-180° (117)"},{"claim":"∠D = 101°","reason":"אותו משפט (117) חל על הזוג B,D; 180°−79°","wrongClaims":["∠D = 79°","∠D = 72°"],"wrongReasons":["כל שתי זוויות במעגל שוות","זוויות היקפיות תמיד 90°"],"detail":"אותו משפט (117) חל על הזוג B,D; 180°−79°"}],"diagram":{"points":{"A":[-3.2889241727506793,1.197070501639841],"B":[-1.4235782507653003,-3.1974091017491033],"C":[3.497867894566835,0.12214823845875426],"D":[-0.7276909178621546,3.4235166025683204],"O":[0,0]},"edges":["AB","BC","CD","DA"],"circles":[["O",3.5]]},"orderDependencies":[[],[]]},{"id":"V23-P22","unit":"L11","title":"מיתר משותף לשני מעגלים","given":"שני מעגלים שמרכזיהם O ו-P נחתכים ב-A וב-B. הישר OP חותך את AB ב-M, AB=10.","goal":"הוכיחו OP ⟂ AB ומצאו AM.","theorems":[115],"steps":[{"claim":"OP ⟂ AB","reason":"ישר המרכזים של שני מעגלים נחתכים מאונך למיתר המשותף (115)","wrongClaims":["OP ∥ AB","OP=AB בהכרח"],"wrongReasons":["כל שני מיתרים מקבילים","כל שני מעגלים נחתכים הם בעלי אותו רדיוס"],"detail":"ישר המרכזים של שני מעגלים נחתכים מאונך למיתר המשותף (115)"},{"claim":"AM=MB=5","reason":"ישר המרכזים חוצה את המיתר המשותף (115): 10/2","wrongClaims":["AM=10","AM=MB=2.5"],"wrongReasons":["כל רדיוס חצי מיתר","משפט נגיעה במעגל ללא משיק"],"detail":"ישר המרכזים חוצה את המיתר המשותף (115): 10/2"}],"diagram":null,"orderDependencies":[[],[]]},{"id":"V23-P23","unit":"L12","title":"המשפט ההפוך לפיתגורס","given":"במשולש ABC נתון AB=10, AC=8, BC=6.","goal":"הוכיחו ש-∠C=90°.","theorems":[124],"steps":[{"claim":"AC² + BC² = 64 + 36 = 100 = AB²","reason":"הצבת האורכים וחישוב ריבועים","wrongClaims":["AC+BC=AB","AC²+AB²=BC²"],"wrongReasons":["חיבור אורכי הצלעות מחייב זווית ישרה","השוואת הזוויות ללא נתונים"],"detail":"הצבת האורכים וחישוב ריבועים"},{"claim":"∠C=90°","reason":"המשפט ההפוך לפיתגורס (124): מול הצלע AB מתקבלת זווית ישרה","wrongClaims":["∠A=90°","∠B=90°"],"wrongReasons":["משפט פיתגורס הישיר בלבד (דורש זווית ישרה)","הגדרת משולש שווה שוקיים"],"detail":"המשפט ההפוך לפיתגורס (124): מול הצלע AB מתקבלת זווית ישרה"}],"diagram":{"points":{"C":[0,0],"A":[8,0],"B":[0,6]},"edges":["AB","BC","CA"],"circles":[]},"orderDependencies":[[],[0]]},{"id":"V23-P24","unit":"L12","title":"חוצה זווית ויחס קטעים","given":"במשולש ABC נתון AB=10, AC=15, BC=20. D על BC ו-AD חוצה את ∠BAC.","goal":"חשבו BD ואת DC.","theorems":[129],"steps":[{"claim":"BD/DC = AB/AC = 2/3","reason":"משפט חוצה זווית פנימית (129)","wrongClaims":["BD/DC=3/2","BD/DC=1"],"wrongReasons":["חוצה זווית תמיד תיכון","משפט פיתגורס ללא זווית ישרה"],"detail":"משפט חוצה זווית פנימית (129)"},{"claim":"BD+DC=20","reason":"D נמצאת על הקטע BC ואורכו 20","wrongClaims":["BD−DC=20","BD·DC=20"],"wrongReasons":["מכפלת קטעי מיתרים ללא מעגל","סכום צלעות במשולש תמיד 20"],"detail":"D נמצאת על הקטע BC ואורכו 20"},{"claim":"BD=8, DC=12","reason":"חמישה חלקים: 20/5=4; שני חלקים ושלושה חלקים","wrongClaims":["BD=12, DC=8","BD=DC=10"],"wrongReasons":["חלוקה לפי יחס 3:2 בסדר הפוך","חלוקה לשני חלקים שווים"],"detail":"חמישה חלקים: 20/5=4; שני חלקים ושלושה חלקים"}],"diagram":null,"orderDependencies":[[],[],[0,1]]},{"id":"V23-P25","unit":"L13","title":"דמיון ויחס שטחים","given":"במשולשים ABC ו-DEF נתון ∠A=∠D, ∠B=∠E, AB=6, DE=9. שטח ABC הוא 20 סמ״ר.","goal":"מצאו שטח DEF.","theorems":[134,140],"steps":[{"claim":"△ABC ∼ △DEF","reason":"דמיון לפי שתי זוויות שוות בהתאמה (134)","wrongClaims":["△ABC ≅ △DEF","△ABC ∼ △DFE"],"wrongReasons":["שתי צלעות יחסיות ללא זווית מספיקות","זווית אחת מספיקה לדמיון"],"detail":"דמיון לפי שתי זוויות שוות בהתאמה (134)"},{"claim":"יחס הדמיון מ-ABC ל-DEF הוא 3/2","reason":"DE/AB=9/6=3/2 לפי התאמת הקודקודים","wrongClaims":["היחס הוא 2/3","היחס הוא 3"],"wrongReasons":["הפרש אורכים במקום מנה","מנה בכיוון ההפוך"],"detail":"DE/AB=9/6=3/2 לפי התאמת הקודקודים","claimHint":"חלקו את אורך הצלע המתאימה ב־DEF באורך הצלע ב־ABC."},{"claim":"שטח DEF = 20·(3/2)² = 45","reason":"יחס שטחים במשולשים דומים הוא ריבוע יחס הדמיון (140)","wrongClaims":["שטח DEF=30","שטח DEF=80/9"],"wrongReasons":["יחס שטחים שווה ליחס אורכים ללא ריבוע","משפט סכום זוויות"],"detail":"יחס שטחים במשולשים דומים הוא ריבוע יחס הדמיון (140)"}],"diagram":{"points":{"A":[0,4.8],"B":[-3.6,0],"C":[4.733333333333334,0],"D":[18.0,7.199999999999999],"E":[12.6,0.0],"F":[25.1,0.0]},"edges":["AB","BC","CA","DE","EF","FD"],"circles":[]},"orderDependencies":[[],[0],[1]]},{"id":"V23-P26","unit":"L13","title":"מיתרים נחתכים","given":"במעגל, המיתרים AB ו-CD נחתכים בתוך המעגל בנקודה P. נתון AP=3, PB=8, CP=4.","goal":"מצאו PD.","theorems":[141],"steps":[{"claim":"AP·PB = CP·PD","reason":"משפט מכפלת קטעי מיתרים נחתכים במעגל (141)","wrongClaims":["AP+PB=CP+PD","AP·CP=PB·PD"],"wrongReasons":["משפט שני משיקים מאותה נקודה","משפט חוצה זווית"],"detail":"משפט מכפלת קטעי מיתרים נחתכים במעגל (141)"},{"claim":"24 = 4·PD","reason":"מציבים 3·8=4·PD","wrongClaims":["11=4·PD","24=8·PD"],"wrongReasons":["חיבור במקום כפל","הצבת PB במקום CP"],"detail":"מציבים 3·8=4·PD"},{"claim":"PD=6","reason":"מחלקים שני אגפים ב-4","wrongClaims":["PD=20","PD=96"],"wrongReasons":["מחסרים 4 משני האגפים","מכפילים ב-4"],"detail":"מחלקים שני אגפים ב-4"}],"diagram":null,"orderDependencies":[[],[0],[1]]}];
/* Local-first V23 learning module. No server, no grading of free written proofs. */
(() => {
  'use strict';
  const POOL = window.GEO_V23_PRACTICE_DATA;
  const KEY = 'geo-theorems-v23-practice-v1';
  const UNIT_NAMES = ['זוויות וישרים מקבילים','משולשים ומצולעים','חפיפה ומשולש שווה שוקיים','דלתון ונקודות מיוחדות','משולש ישר זווית','מקבילית ומלבן','מעוין','ריבוע','טרפז וקטעי אמצעים','מעגל: מיתרים, זוויות ומשיקים','מעגלים ומרובעים','פיתגורס, תאלס וחוצה זווית','דמיון ויחסי קטעים'];
  const MODES = [
    ['reason','שלב 1: השלמת נימוקים'],['claim','שלב 2: השלמת טענות'],
    ['order','שלב 3: סדר צעדי פתרון'],['free','שלב 4: כתיבה עצמאית']
  ];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Isolate mathematical Latin tokens inside Hebrew text while keeping their exact characters.
  // Keep each complete expression (including numeric coefficients followed by point names)
  // in one isolated MathJax item. Parenthesized theorem references remain plain text.
  const mixedPattern=/\((?:[1-9][0-9]{0,2})\)|[A-Z∠△0-9√−][A-Z0-9∠△₁₂₃ .·=²³√∥⟂+−\-/:()°]*[A-Z0-9°²³]/g;
  function mixed(s) {
    const value=String(s??'');
    // In the defined exercise source, parenthesized integers are theorem
    // citations, not arithmetic groups. A period followed by whitespace and
    // Latin/math input starts a new sentence. Protect these prose delimiters
    // before tokenizing, so MathJax cannot swallow part of the citation or
    // concatenate the next named point with the preceding equality.
    const attachFinalPeriod=[...value.matchAll(mixedPattern)].some(m=>/\.\s+[A-Z∠△]/.test(m[0]));
    const pieces=value.split(/(\((?:[1-9][0-9]{0,2})\)|\.\s+(?=[A-Z∠△0-9√−]))/g);
    return pieces.map((piece,i)=>{
      if(i%2)return esc(piece);
      let out='',last=0;
      const matches=[...piece.matchAll(mixedPattern)];
      // A point name isolated by a protected prose delimiter stays in math style.
      for(const m of [i>0?piece.match(/^[A-Z](?=\s|$)/):null,i<pieces.length-1?piece.match(/(?<![A-Z0-9])[A-Z](?=\s*$)/):null]){
        if(m&&!matches.some(x=>x.index<=m.index&&m.index<x.index+x[0].length))matches.push(m);
      }
      matches.sort((a,b)=>a.index-b.index);
      for(const m of matches){
        const part=m[0],index=m.index;
        out+=esc(piece.slice(last,index));
        if(/^\(\d+\)$/.test(part))out+=esc(part);
        else {
          const math='<bdi dir="ltr" data-v23-math="'+esc(part)+'">'+esc(part)+'</bdi>';
          // Prevent a terminal period from becoming a standalone print line
          // after separating a sentence boundary from adjacent math.
          if(attachFinalPeriod&&i===pieces.length-1&&piece.slice(index+part.length)==='.'){
            out+='<span style="display:inline-block;white-space:nowrap;max-width:100%">'+math+'.</span>';
            last=index+part.length+1;continue;
          }
          out+=math;
        }
        last=index+part.length;
      }
      return out+esc(piece.slice(last));
    }).join('');
  }
  function parseProgress(raw) {
    try {
      const o=JSON.parse(raw||'null');
      if(o && o.version===1 && o.records && typeof o.records==='object' && !Array.isArray(o.records)) return {version:1, records:o.records};
    } catch(_) {}
    return {version:1,records:{}};
  }
  function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  const rotateOptions=(values,seed)=>values.map((v,i)=>({v,h:hash(seed+':'+i)})).sort((a,b)=>a.h-b.h).map(x=>x.v);
  function oldWrongUnits(raw) {
    try {
      const p=JSON.parse(raw||'{}'),counts={};
      for (const [id,v] of Object.entries(p.answers||{})) {
        const match=/^(L(?:0[1-9]|1[0-3]))-Q\d+$/.exec(id);
        if(match && v && v.correct===false) counts[match[1]]=(counts[match[1]]||0)+1;
      }
      return counts;
    } catch(_) {return {};}
  }
  function adaptiveQueue(records, prior, scope='all') {
    const weight = q=>{
      const r=records[q.id]||{};
      const wrong=Math.min(20,Math.max(0,Number(r.mistakes)||0));
      const solved=Math.max(0,Number(r.successes)||0);
      return ((r.last==='wrong'?100:0)+Math.max(0,wrong-solved*2)*7+(prior[q.unit]||0)*5+(solved===0?8:0));
    };
    return POOL.filter(q=>scope==='all'||q.unit===scope).slice().sort((a,b)=>weight(b)-weight(a)||(Number(records[a.id]?.lastAt)||0)-(Number(records[b.id]?.lastAt)||0)||a.id.localeCompare(b.id));
  }
  function choiceOptions(q,i,mode){
    const s=q.steps[i];
    return rotateOptions(mode==='reason'?[s.reason,...s.wrongReasons]:[s.claim,...s.wrongClaims],q.id+mode+i);
  }
  function grade(q,mode,responses) {
    if(mode==='free') return null;
    if(mode==='order'){
      const n=q.steps.length, positions=responses.map(Number);
      if(positions.length!==n || new Set(positions).size!==n || positions.some(x=>!Number.isInteger(x)||x<1||x>n))return q.steps.map(()=>false);
      const deps=q.orderDependencies||q.steps.map((_,i)=>i?[i-1]:[]);
      return deps.map((prerequisites,i)=>prerequisites.every(j=>positions[j]<positions[i]));
    }
    const correct=q.steps.map(s=>String(mode==='claim'?s.claim:s.reason));
    return correct.map((target,i)=>responses[i]===target);
  }
  const LABEL=(unit)=>UNIT_NAMES[Number(unit.slice(1))-1]||unit;
  let nextMount=0;
  function mount(container,options={}) {
    if(!container || typeof container.querySelector!=='function') throw new TypeError('V23 practice container is required');
    const mountId=++nextMount;
    const idBase='v23p-'+mountId+'-';
    let closed=false, board=null, epoch=0;
    let tab=options.initialTab==='adaptive'?'adaptive':'proofs';
    let mode='reason', scope='all', current=POOL.find(x=>x.id===options.proofId)||POOL[0], stepHint=0;
    let model=false, feedback=null, storageWarning=false, order=[];
    const answers=new Map(),drafts=new Map(), sessionSeen=new Set(), assisted=new Set(), gradedAttempts=new Set();
    const qkey=()=>current.id+'|'+mode;
    let state,prior;
    try {state=parseProgress(localStorage.getItem(KEY));prior=oldWrongUnits(localStorage.getItem('geo-theorems-progress-v1'));} catch(_){state=parseProgress(null);prior={};storageWarning=true;}
    function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){storageWarning=true;}}
    function persist(result){
      if(result===null)return;
      const r=state.records[current.id]||{attempts:0,mistakes:0,successes:0};
      const wrong=result.filter(x=>!x).length;
      r.attempts=(Number(r.attempts)||0)+1;
      r.mistakes=(Number(r.mistakes)||0)+wrong;
      r.successes=(Number(r.successes)||0)+(wrong===0?1:0);
      r.last=wrong?'wrong':'correct';r.lastAt=Date.now();
      state.records[current.id]=r;save();
    }
    function getAns(){return answers.get(qkey())||{};}
    function resetView(){feedback=null;model=false;stepHint=0;order=rotateOptions(current.steps.map((_,i)=>i+1),current.id+'order');if(order.every((x,i)=>x===i+1))order.push(order.shift());}
    function changeQuestion(next){if(!next)return;current=next;resetView();}
    function nextAdaptive(){
      let queue=adaptiveQueue(state.records,prior,scope).filter(q=>q.id!==current.id);
      let next=queue.find(q=>!sessionSeen.has(q.id));
      if(!next){sessionSeen.clear();next=queue[0]||current;}
      sessionSeen.add(next.id);
      changeQuestion(next);
    }
    function selectOptions(items,selected){return items.map(([v,txt])=>'<option value="'+esc(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+esc(txt)+'</option>').join('');}
    function focusStatus(){container.querySelector('.v23p-feedback')?.focus();}
    function destroyBoard(){if(board){try{window.JXG.JSXGraph.freeBoard(board);}catch(_){}board=null;}}
    function drawDiagram(){
      const el=container.querySelector('.v23p-board');const desc=current.diagram;
      if(!el||!desc)return;
      const token=epoch;
      const run=()=>{
        if(closed||token!==epoch||!el.isConnected)return;
        if(!window.JXG?.JSXGraph){el.textContent='שרטוט לא נטען. הנתונים בטקסט מספיקים לפתרון.';return;}
        try {
          const m={points:desc.points,segments:desc.edges.map(e=>({a:e[0],b:e[1],aux:false})),circles:(desc.circles||[]).map(([center,r])=>({center,r}))};
          const visual=window.GEO_V25_VISUAL;
          visual.guardPrint(window.JXG);
          board=window.JXG.JSXGraph.initBoard(el.id,{boundingbox:visual.normalizedBounds(m,el.clientWidth,el.clientHeight),axis:false,grid:false,keepaspectratio:true,showNavigation:false,showCopyright:false,pan:{enabled:false},zoom:{wheel:false,pinch:false},point:{size:0},showInfobox:false,renderer:'svg',title:'שרטוט תרגול',description:'הצבעים להבחנה חזותית בלבד; הנתונים בשאלה קובעים.'});
          visual.draw(board,el,m);
        }catch(err){destroyBoard();el.textContent='שרטוט לא נטען. הנתונים בטקסט מספיקים לפתרון.';}
      };
      if(window.JXG?.JSXGraph)run();
      else {
        if(!window._geoGraphLoader){
          window._geoGraphLoader=new Promise((resolve,reject)=>{
            if(!document.querySelector('link[href$="assets/vendor/jsxgraph.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='assets/vendor/jsxgraph.css';document.head.append(l);}
            const js=document.createElement('script');js.src='assets/vendor/jsxgraphcore.js';js.onload=resolve;js.onerror=reject;document.head.append(js);
          });
        }
        window._geoGraphLoader.then(run,()=>{if(!closed&&token===epoch)el.textContent='JSXGraph אינו זמין. אפשר לפתור לפי הנתונים בטקסט.';});
      }
    }
    function typeset(){
      const mj=window.MathJax;
      if(!mj)return;
      const token=epoch;
      Promise.resolve(mj.startup?.promise).then(()=>{
        if(closed||token!==epoch||!mj.typesetPromise)return;
        const nodes=[...container.querySelectorAll('[data-v23-math]')].filter(n=>n.dataset.v23Math.trim());
        if(!nodes.length)return;
        for(const n of nodes){
          const tex=n.dataset.v23Math.trim().replace(/√(\d+)/g,'\\sqrt{$1}').replace(/∠/g,'\\angle ').replace(/△/g,'\\triangle ').replace(/∥/g,'\\parallel ').replace(/⟂/g,'\\perp ').replace(/²/g,'^{2}').replace(/°/g,'^{\\circ}').replace(/·/g,'\\cdot ').replace(/−/g,'-');
          // Use math delimiters only after the engine actually exposes typesetPromise.
          n.textContent='\\('+tex+'\\)';
        }
        return mj.typesetPromise(nodes).then(()=>{
          if(closed||token!==epoch)return;
          for(const n of nodes){if(n.querySelector('mjx-merror')||!n.querySelector('mjx-container'))n.textContent=n.dataset.v23Math;}
        },()=>{for(const n of nodes)n.textContent=n.dataset.v23Math;});
      }).catch(()=>{});
    }
    function modelMarkup(){
      return '<details class="v23p-model" open><summary>פתרון מלא מנומק</summary><table role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">טענה / חישוב</th><th role="columnheader" scope="col">נימוק</th></tr></thead><tbody role="rowgroup">'+
        current.steps.map(s=>'<tr role="row"><td role="cell">'+mixed(s.claim)+'</td><td role="cell">'+mixed(s.detail)+'</td></tr>').join('')+'</tbody></table><p>השוו את הנימוקים ולא רק את התוצאה. דרך פתרון מתמטית תקפה אחרת יכולה להתקבל בכיתה.</p><p>משפטים קשורים: '+current.theorems.map(n=>'<a href="#theorem-'+n+'">משפט '+n+'</a>').join(' · ')+'</p></details>';
    }
    function inputMarkup(){
      const vals=getAns();
      if(mode==='free')return '<label for="'+idBase+'draft">כתבו במחברת או כאן את ההוכחה, עם נימוק לכל טענה.</label><textarea id="'+idBase+'draft" class="v23p-draft" rows="7" placeholder="הטענה הראשונה…">'+esc(drafts.get(current.id)||'')+'</textarea><p>אין ציון אוטומטי לכתיבה חופשית. לאחר סיום, פתחו את הפתרון והשוו בעצמכם את תקפות כל מעבר.</p>';
      if(mode==='order'){
        return '<p>בחרו מיקום ייחודי לכל צעד, כך שטענה הנדרשת להצדקת צעד אחר תופיע לפניו. צעדים שאינם תלויים זה בזה יכולים להופיע בכל סדר.</p><ol class="v23p-order">'+order.map(i=>'<li><span>'+mixed(current.steps[i-1].claim)+'</span><label for="'+idBase+'o'+i+'">מיקום בפתרון</label><select id="'+idBase+'o'+i+'" data-order-step="'+i+'">'+selectOptions([['','בחרו…'],...current.steps.map((_,j)=>[String(j+1),String(j+1)])],vals[i]||'')+'</select></li>').join('')+'</ol>';
      }
      return '<p>בחרו טענה הנובעת בהכרח מן הנתונים והצעדים הקודמים, או נימוק תקף לטענה המוצגת. שוויון המתקיים רק במקרה פרטי אינו מספיק.</p><table class="v23p-table" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">טענה / חישוב</th><th role="columnheader" scope="col">נימוק</th></tr></thead><tbody role="rowgroup">'+
        current.steps.map((s,i)=>{
          const options=choiceOptions(current,i,mode),sel='<label class="v23p-sr" for="'+idBase+'s'+i+'">'+(mode==='reason'?'נימוק':'טענה')+' לשורה '+(i+1)+'</label><select id="'+idBase+'s'+i+'" data-answer-step="'+i+'"><option value="">בחרו…</option>'+options.map(v=>'<option value="'+esc(v)+'"'+(vals[i]===v?' selected':'')+'>'+esc(window.GEO_ANGLE_TEXT.optionText(v))+'</option>').join('')+'</select>';
          const res=feedback?.result?.[i];
          const mark=res===undefined?'':'<small class="'+(res?'v23p-ok':'v23p-error')+'">'+(res?'נכון':'בדקו שוב')+'</small>';
          return '<tr role="row"><td role="cell">'+ (mode==='reason'?mixed(s.claim):sel+mark)+'</td><td role="cell">'+(mode==='claim'?mixed(s.claimHint||s.reason):sel+mark)+'</td></tr>';
        }).join('')+'</tbody></table>';
    }
    function render(focus=false) {
      if(closed)return;
      destroyBoard();epoch++;
      const r=state.records[current.id]||{};
      const units=[['all','כל 13 היחידות'],...UNIT_NAMES.map((name,i)=>['L'+String(i+1).padStart(2,'0'),name])];
      const cards=POOL.filter(q=>scope==='all'||q.unit===scope);
      const selected=cards.find(q=>q.id===current.id)||cards[0];
      if(selected!==current){changeQuestion(selected);}
      const attempted=Object.values(state.records).filter(x=>x.attempts>0).length;
      const priorN=Object.values(prior).reduce((a,b)=>a+b,0);
      const isReview=tab==='adaptive';
      const hint=stepHint?'<div class="v23p-hint" role="status"><strong>רמז לצעד '+stepHint+':</strong> '+mixed(mode==='order'?'בדקו אילו מהנתונים או מהטענות האחרות דרושים להצדקת '+current.steps[stepHint-1].claim+'. צעדים עצמאיים ניתן לסדר בכל סדר.':mode==='claim'?'השתמשו בנימוק שמופיע בשורה זו על הנתונים או על התוצאה מהשורה הקודמת.':'איזו תכונה מהיחידה "'+LABEL(current.unit)+'" מחברת בין הנתון או הטענה הקודמת לבין הטענה בשורה זו? אם מדובר בחישוב, בדקו את הפעולה ואת המספרים.')+'</div>':'';
      container.innerHTML='<section class="v23p" dir="rtl" lang="he" aria-label="מרחב הוכחה ותרגול"><h1>בניית הוכחות ותרגול מותאם</h1><p>26 משימות חדשות, שתי משימות בכל יחידה. התקדמו מהשלמת נימוקים לכתיבה עצמאית.</p><div class="v23p-tabrow" role="group" aria-label="בחירת מסלול"><button type="button" data-tab="proofs" aria-pressed="'+(tab==='proofs')+'">מסלול הוכחות</button><button type="button" data-tab="adaptive" aria-pressed="'+isReview+'">תרגול לפי טעויות</button></div><div class="v23p-stats"><span>משימות שנבדקו: '+attempted+' מתוך 26</span><span>טעויות ישנות מזוהות: '+priorN+'</span><span>שמירה מקומית בלבד</span></div>'+
        (storageWarning?'<p class="v23p-error" role="status">האחסון המקומי אינו זמין; ההתקדמות נשמרת רק עד סגירת המסך.</p>':'')+
        (isReview?'<p>המסלול מחזיר תחילה משימות שבהן טעיתם ויחידות חלשות, ומשלב שאלות מיחידות אחרות. טעויות במאגר הקודם משמשות רמז לנושא בלבד, לא לאותה שאלה.</p>':'')+
        '<div class="v23p-controls"><label>יחידה<select data-control="scope">'+selectOptions(units,scope)+'</select></label><label>משימה<select data-control="question">'+selectOptions(cards.map(x=>[x.id,LABEL(x.unit)+' — '+x.title]),current.id)+'</select></label><label>רמת הדרכה<select data-control="mode">'+selectOptions(MODES,mode)+'</select></label>'+
        (isReview?'<button type="button" data-action="next">תרגול מותאם הבא</button>':'<button type="button" data-action="next">המשימה הבאה</button>')+'</div><article class="v23p-problem"><header><span class="v23p-chip">'+esc(LABEL(current.unit))+'</span><h2 tabindex="-1">'+esc(current.title)+'</h2></header><div class="v23p-givens"><p><strong>נתון:</strong> '+mixed(current.given)+'</p><p><strong>יש למצוא / להוכיח:</strong> '+mixed(current.goal)+'</p></div>'+
        (current.diagram?'<figure><div id="'+idBase+'board" class="v23p-board jxgbox" role="img" aria-label="שרטוט סכמטי למשימה: '+esc(current.title)+'"></div><figcaption>שרטוט סכמטי ביחס אחיד בעת שינוי גודל המסך, להמחשת הנתונים; אינו בקנה מידה פיזי. אין למדוד ממנו אורכים או זוויות או להסיק שוויון וניצבות ממראה בלבד.</figcaption></figure>':'')+
        '<div class="v23p-response">'+inputMarkup()+'</div><div class="v23p-actions">'+(mode==='free'?'':'<button type="button" data-action="check">בדיקה</button><button type="button" data-action="hint">רמז לצעד הבא</button>')+
        '<button type="button" data-action="model">'+(model?'הסתרת פתרון':'השוואה לפתרון מלא')+'</button><button type="button" data-action="reset">איפוס הניסיון</button></div>'+hint+
        '<div class="v23p-feedback" aria-live="polite" tabindex="-1">'+(feedback?window.GEO_ANGLE_TEXT.html(feedback.text):'')+'</div>'+
        '<p class="v23p-small">ניסיונות מסווגים במשימה: '+(r.attempts||0)+'; הצלחות מלאות: '+(r.successes||0)+'</p>'+(model?modelMarkup():'')+'</article></section>';
      drawDiagram();
      typeset();
      if(focus)container.querySelector('.v23p-problem h2')?.focus();
    }
    function controls(e) {
      const t=e.target;
      if(e.type==='input' && !t.matches('.v23p-draft'))return;
      if(t.matches('[data-control]')){
        switch(t.dataset.control){
          case 'scope':scope=t.value;changeQuestion((tab==='adaptive'?adaptiveQueue(state.records,prior,scope):POOL.filter(q=>scope==='all'||q.unit===scope))[0]);break;
          case 'question':changeQuestion(POOL.find(q=>q.id===t.value));break;
          case 'mode':mode=t.value;resetView();break;
        }
        render();container.querySelector('[data-control="'+t.dataset.control+'"]')?.focus();return;
      }
      if(t.matches('[data-answer-step]')){const a=getAns();a[t.dataset.answerStep]=t.value;answers.set(qkey(),a);}
      if(t.matches('[data-order-step]')){const a=getAns();a[t.dataset.orderStep]=t.value;answers.set(qkey(),a);}
      if(t.matches('.v23p-draft'))drafts.set(current.id,t.value);
    }
    function click(e){
      const btn=e.target.closest('button');if(!btn||!container.contains(btn))return;
      if(btn.dataset.tab){tab=btn.dataset.tab;if(tab==='adaptive'){sessionSeen.clear();const q=adaptiveQueue(state.records,prior,scope)[0];if(q){changeQuestion(q);sessionSeen.add(q.id);}}render();container.querySelector('[data-tab="'+tab+'"]')?.focus();return;}
      switch(btn.dataset.action){
        case 'next':if(tab==='adaptive')nextAdaptive();else{const list=POOL.filter(q=>scope==='all'||q.unit===scope);changeQuestion(list[(list.indexOf(current)+1)%list.length]);}render(true);break;
        case 'model':model=!model;if(model)assisted.add(current.id);render();container.querySelector('[data-action="model"]')?.focus();break;
        case 'reset':answers.delete(qkey());drafts.delete(current.id);resetView();render(true);break;
        case 'hint':{
          const vals=getAns(),i=mode==='order'?grade(current,'order',current.steps.map((_,j)=>vals[j+1]||'')).findIndex(ok=>!ok):current.steps.findIndex((s,j)=>vals[j]!==String(mode==='claim'?s.claim:s.reason));
          stepHint=i<0?current.steps.length:i+1;assisted.add(current.id);render();container.querySelector('[data-action="hint"]')?.focus();break;
        }
        case 'check':{
          const vals=getAns();let all;
          if(mode==='order'){
            if(current.steps.some((_,i)=>!vals[i+1])||new Set(current.steps.map((_,i)=>vals[i+1])).size!==current.steps.length){feedback={text:'בחרו מיקום ייחודי לכל צעד לפני הבדיקה.'};render();focusStatus();break;}
            all=current.steps.map((_,i)=>vals[i+1]);
          }else{
            all=current.steps.map((_,i)=>vals[i]||'');
            if(all.some(v=>!v)){feedback={text:'השלימו את כל הבחירות לפני הבדיקה.'};render();focusStatus();break;}
          }
          let result=grade(current,mode,all);
          // A learner may reveal a solution before checking; never count such attempts as independent mastery.
          const assistedAttempt=assisted.has(current.id);
          const signature=qkey()+'|'+JSON.stringify(all);
          const repeat=gradedAttempts.has(signature);
          if(!assistedAttempt&&!repeat){persist(result);gradedAttempts.add(signature);}
          feedback={result,text:(result.every(Boolean)?(mode==='order'?'כל הצעדים מופיעים בסדר תקף לפי התלויות בפתרון המודגם.':'כל הצעדים תואמים לפתרון המודגם.'):result.filter(Boolean).length+' מתוך '+result.length+(mode==='order'?' צעדים עומדים בתלויות הנדרשות.':' צעדים מתאימים לפתרון המודגם.')+' אפשר לנסות שוב.')+
            (assistedAttempt?' בדיקה לאחר סיוע אינה נספרת כהצלחה עצמאית.':repeat?' הניסיון הזה כבר נבדק; המונה לא השתנה.':'')};
          render();focusStatus();break;
        }
      }
    }
    container.addEventListener('change',controls);container.addEventListener('input',controls);container.addEventListener('click',click);
    if(tab==='adaptive'){changeQuestion(adaptiveQueue(state.records,prior,scope)[0]);sessionSeen.add(current.id);}
    else resetView();
    render();
    return ()=>{closed=true;epoch++;destroyBoard();container.removeEventListener('change',controls);container.removeEventListener('input',controls);container.removeEventListener('click',click);};
  }
  window.GEO_V23_PRACTICE={mount, grade, adaptiveQueue, oldWrongUnits, parseProgress, choiceOptions, data:POOL};
})();
