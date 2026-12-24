/* GQC-011: reviewed presentation corrections; historical source in data.js remains unchanged. */
window.GEO_DISPLAY_CORRECTIONS={"44":{"title":"זוויות סמוכות במקבילית","statement":"במקבילית, סכום כל שתי זוויות פנימיות סמוכות הוא 180°.","formula":"\\angle A+\\angle B=\\angle B+\\angle C=\\angle C+\\angle D=\\angle D+\\angle A=180^\\circ","rationale":"זוויות חד-צדדיות בין צלעות מקבילות. הנוסחה בעמוד המקורי מחברת בטעות זוויות נגדיות.","type":"SOURCE_FORMULA_ERROR"},"50":{"title":"זוויות סמוכות משלימות - מקבילית","statement":"אם במרובע קמור סכום כל שתי זוויות פנימיות סמוכות הוא 180°, המרובע הוא מקבילית.","formula":"\\begin{array}{c}\\angle A+\\angle B=180^\\circ,\\quad\\angle B+\\angle C=180^\\circ\\\\\\Rightarrow\\quad AB\\parallel CD,\\quad BC\\parallel AD\\end{array}","rationale":"ההפוך למשפט זוויות חד-צדדיות. תנאי הסכום על זוויות נגדיות בלבד אינו מספיק.","type":"SOURCE_FORMULA_ERROR"},"104":{"title":"זוויות מרכזיות שוות נשענות על מיתרים שווים","statement":"באותו מעגל, זוויות מרכזיות שוות נשענות על מיתרים שווים. בתרשים: אם ∠AOB = ∠COD, אז AB = CD.","formula":"\\angle AOB=\\angle COD\\;\\Rightarrow\\;AB=CD","rationale":"משולשים AOB ו-COD חופפים לפי צ.ז.צ. כיתוב המקור מדבר על זוויות היקפיות, ואילו הנתון והשרטוט מרכזיים.","type":"SOURCE_PROSE_DIAGRAM_MISMATCH"}};
for (const [key, fix] of Object.entries(window.GEO_DISPLAY_CORRECTIONS)) {
    const theorem=window.GEO_DATA.theorems.find(t=>t.id===Number(key));
    if (!theorem) throw new Error('Missing corrected theorem '+key);
    theorem.historicalVersion={title:theorem.title,statement:theorem.statement,formula:theorem.formula};
    theorem.title=fix.title;
    theorem.statement=fix.statement;
    theorem.formula=fix.formula;
    theorem.editorialNote='תיקון בנוסח הלימודי: '+fix.rationale+' הנוסח והאיור ההיסטוריים נשמרו להשוואה.';
    theorem.qaStatus='NEEDS_REVIEW';
    theorem.qaNote='תיקון מתמטי מוסבר, אך בדיקת שרטוט עצמאית וחתימת מומחה טרם הושלמו.';
}
