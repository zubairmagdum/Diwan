#!/bin/bash
cd ~/projects/diwan
source <(grep -v '^#' .env.local | sed 's/^/export /' | sed 's/"//g')

echo "╔══════════════════════════════════════════════════════════╗"
echo "║    DIWAN — Processing All Books (Local Embeddings)      ║"
echo "╚══════════════════════════════════════════════════════════╝"

# Original books
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Tafsir Ibn Kathir all 10 volumes.pdf" --title "Tafsir Ibn Kathir (Complete)" --author "Ibn Kathir" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Tafsir al Qurtubi - Vol I.pdf" --title "Tafsir al-Qurtubi Vol. 1" --author "Imam al-Qurtubi" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Tafsir al-Qurtubi Vol. 2.pdf" --title "Tafsir al-Qurtubi Vol. 2" --author "Imam al-Qurtubi" --category tafsir --language en
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Riyad-Us-Saliheen-ara.pdf" --title "Riyad al-Salihin (Arabic)" --author "Imam al-Nawawi" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"AL LULU WAL MARJAN English 1.pdf" --title "Al-Lu'lu' wal-Marjan" --author "Muhammad Fuad Abdul Baqi" --category hadith --language en

# Mirqat al-Mafatih (skip vol 02-2 and 06-2 duplicates)
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-01.pdf" --title "Mirqat al-Mafatih Vol. 1" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-03.pdf" --title "Mirqat al-Mafatih Vol. 3" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-04.pdf" --title "Mirqat al-Mafatih Vol. 4" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-05.pdf" --title "Mirqat al-Mafatih Vol. 5" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-06.pdf" --title "Mirqat al-Mafatih Vol. 6" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-07.pdf" --title "Mirqat al-Mafatih Vol. 7" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-08.pdf" --title "Mirqat al-Mafatih Vol. 8" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-09.pdf" --title "Mirqat al-Mafatih Vol. 9" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-10.pdf" --title "Mirqat al-Mafatih Vol. 10" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-11.pdf" --title "Mirqat al-Mafatih Vol. 11" --author "Mulla Ali al-Qari" --category hadith --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/Mirqat/"Mirqat Al-Mafatih Sharh Mishkat Al-Masabih-12.pdf" --title "Mirqat al-Mafatih Vol. 12" --author "Mulla Ali al-Qari" --category hadith --language ar

# Nadhratul Naeem
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"Nudra tul Nauem.pdf" --title "Nadhrat al-Na'im Vol. 1" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 2.pdf" --title "Nadhrat al-Na'im Vol. 2" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 3.pdf" --title "Nadhrat al-Na'im Vol. 3" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 4.pdf" --title "Nadhrat al-Na'im Vol. 4" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 5.pdf" --title "Nadhrat al-Na'im Vol. 5" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 6.pdf" --title "Nadhrat al-Na'im Vol. 6" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 7.pdf" --title "Nadhrat al-Na'im Vol. 7" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 8.pdf" --title "Nadhrat al-Na'im Vol. 8" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 9.pdf" --title "Nadhrat al-Na'im Vol. 9" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 10.pdf" --title "Nadhrat al-Na'im Vol. 10" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 11.pdf" --title "Nadhrat al-Na'im Vol. 11" --author "Various Scholars" --category tasawwuf --language ar
node scripts/process-book-local.js ~/Desktop/"Islamic Books"/"Nadhratul Naeem"/"نضرة النعيم 12.pdf" --title "Nadhrat al-Na'im Vol. 12" --author "Various Scholars" --category tasawwuf --language ar

echo ""
echo "=== ALL DONE ==="
