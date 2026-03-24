#!/bin/bash
cd ~/projects/diwan
source <(grep -v '^#' .env.local | sed 's/^/export /' | sed 's/"//g')

echo "=== Processing Ihya EPUBs ==="
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/Ihya-1937-V001.epub --title "Ihya Ulum al-Din Vol. 1 (Arabic)" --author "Imam al-Ghazali" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/Ihya-1937-V002.epub --title "Ihya Ulum al-Din Vol. 2 (Arabic)" --author "Imam al-Ghazali" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/Ihya-1937-V003.epub --title "Ihya Ulum al-Din Vol. 3 (Arabic)" --author "Imam al-Ghazali" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/Ihya-1937-V004.epub --title "Ihya Ulum al-Din Vol. 4 (Arabic)" --author "Imam al-Ghazali" --category tasawwuf --language ar

echo ""
echo "=== Processing Ma'arif al-Qur'an (Urdu) EPUBs ==="
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-01.epub" --title "Ma'arif al-Qur'an Vol. 1 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-02.epub" --title "Ma'arif al-Qur'an Vol. 2 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-03.epub" --title "Ma'arif al-Qur'an Vol. 3 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-04.epub" --title "Ma'arif al-Qur'an Vol. 4 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-05.epub" --title "Ma'arif al-Qur'an Vol. 5 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-06.epub" --title "Ma'arif al-Qur'an Vol. 6 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-07.epub" --title "Ma'arif al-Qur'an Vol. 7 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"Maarif-ul-Quran Vol-08.epub" --title "Ma'arif al-Qur'an Vol. 8 (Urdu)" --author "Mufti Shafi Usmani" --category tafsir --language ur

echo ""
echo "=== Processing English Maariful Quran EPUBs ==="
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-1.epub" --title "Maariful Quran Vol. 1 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-2.epub" --title "Maariful Quran Vol. 2 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-3.epub" --title "Maariful Quran Vol. 3 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-4.epub" --title "Maariful Quran Vol. 4 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-5.epub" --title "Maariful Quran Vol. 5 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-6.epub" --title "Maariful Quran Vol. 6 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-7.epub" --title "Maariful Quran Vol. 7 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"English-MaarifulQuran-MuftiShafiUsmaniRA-Vol-8.epub" --title "Maariful Quran Vol. 8 (English)" --author "Mufti Shafi Usmani" --category tafsir --language en

echo ""
echo "=== Processing Shamela EPUB ==="
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/ePublications/"02_shamela000057_البدور_الزاهرة_في_القراءات_العشر_المتواترة_عبد.epub" --title "Al-Budur al-Zahira fi al-Qira'at al-Ashr" --author "Abd al-Fattah al-Qadi" --category qiraat --language ar

echo ""
echo "=== ALL DONE ==="
