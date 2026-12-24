/* V23 teaching overlay only: keep the original applied.js and JSON intact.
   The original order, four options, stable Lxx-Qnn identity and correctIndex survive. */
(() => {
  'use strict';
  const replacements = {
    'L11-Q10': {
      prompt:'שני מעגלים שונים נחתכים בשתי נקודות שונות C ו-D. מה תכונת ישר המרכזים ביחס למיתר המשותף CD?',
      choices:['הוא מקביל ל-CD','הוא מאונך ל-CD וחוצה אותו','הוא יוצר עם CD זווית של 45°','אין קשר קבוע'],
      solution:'לפי משפט 115, ישר המרכזים הוא האנך האמצעי למיתר המשותף CD. כל אחד ממרכזי המעגלים נמצא במרחק שווה מ-C ומ-D. חשוב: קטע המרכזים עצמו אינו חייב לחצות את המיתר.'
    },
    'L12-Q9': {
      prompt:'במשולש ABC, הנקודה D על הצלע AB והנקודה E על הצלע AC. נתון DE מקביל ל-BC ו-AD/AB=1/2. אם BC=14, מה אורך DE?',
      solution:'ממשפט תאלס המורחב (משפט 126): DE/BC=AD/AB=1/2. לכן DE=14·1/2=7.'
    },
    'L12-Q10': {
      prompt:'במשולש ABC, הנקודה D על הצלע BC. הקטע AD חוצה את הזווית הפנימית A. אם AB=8, AC=12 ו-BD=6, מה אורך DC?',
      solution:'לפי משפט חוצה הזווית (129), BD/DC=AB/AC=8/12. לכן DC=6·12/8=9.'
    },
    'L13-Q8': {
      prompt:'בשני משולשים, שתי צלעות של המשולש הגדול ארוכות פי 3 מהצלעות המתאימות במשולש הקטן, והזווית הכלואה ביניהן שווה בשני המשולשים. אורך הצלע השלישית במשולש הקטן הוא 4. מה אורך הצלע השלישית במשולש הגדול?',
      solution:'לפי משפט הדמיון צלע־זווית־צלע (133), המשולשים דומים ביחס 3 (גדול לקטן). אורך הצלע המתאימה הוא 4·3=12.'
    },
    'L13-Q10': {
      prompt:'במעגל, המיתרים AB ו-CD נחתכים בנקודה E בתוך המעגל. נתון AE=3, EB=8, CE=4. מה אורך ED?',
      solution:'לפי משפט 141, AE·EB=CE·ED. לכן 3·8=4·ED, ומתקבל ED=6.'
    }
  };
  if (!window.GEO_APPLIED) throw new Error('V23 legacy practice requires applied.js');
  for (const [id, fix] of Object.entries(replacements)) {
    const [unit, question] = id.split('-Q');
    const original = window.GEO_APPLIED[unit]?.[Number(question)-8];
    if (!original) throw new Error('V23 missing exercise '+id);
    Object.assign(original, fix);
  }
  window.GEO_V23_LEGACY_PRACTICE_FIXES = Object.freeze(replacements);
})();
