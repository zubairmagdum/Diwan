#!/usr/bin/env node

/**
 * DIWAN — Process All Books
 * 
 * Run from the diwan project root:
 *   source <(grep -v '^#' .env.local | sed 's/^/export /' | sed 's/"//g')
 *   node scripts/process-all.js
 */

const { execSync } = require("child_process");
const path = require("path");

const BOOKS_DIR = path.join(require("os").homedir(), "Desktop", "Islamic Books");

const books = [
  // Ihya Ulum al-Din — 5 volumes
  { file: "Ihya-1937-V001.pdf", title: "Ihya Ulum al-Din Vol. 1", author: "Imam al-Ghazali", category: "tasawwuf", language: "ar" },
  { file: "Ihya-1937-V002.pdf", title: "Ihya Ulum al-Din Vol. 2", author: "Imam al-Ghazali", category: "tasawwuf", language: "ar" },
  { file: "Ihya-1937-V003.pdf", title: "Ihya Ulum al-Din Vol. 3", author: "Imam al-Ghazali", category: "tasawwuf", language: "ar" },
  { file: "Ihya-1937-V004.pdf", title: "Ihya Ulum al-Din Vol. 4", author: "Imam al-Ghazali", category: "tasawwuf", language: "ar" },
  { file: "ihya-v2.pdf", title: "Ihya Ulum al-Din Vol. 2 (alt edition)", author: "Imam al-Ghazali", category: "tasawwuf", language: "ar" },
  
  // Ma'arif al-Qur'an — 8 volumes
  { file: "Maarif-ul-Quran Vol-01.pdf", title: "Ma'arif al-Qur'an Vol. 1", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-02.pdf", title: "Ma'arif al-Qur'an Vol. 2", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-03.pdf", title: "Ma'arif al-Qur'an Vol. 3", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-04.pdf", title: "Ma'arif al-Qur'an Vol. 4", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-05.pdf", title: "Ma'arif al-Qur'an Vol. 5", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-07-2.pdf", title: "Ma'arif al-Qur'an Vol. 7 Part 2", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-07.pdf", title: "Ma'arif al-Qur'an Vol. 7", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  { file: "Maarif-ul-Quran Vol-08.pdf", title: "Ma'arif al-Qur'an Vol. 8", author: "Mufti Shafi Usmani", category: "tafsir", language: "en" },
  
  // Tafsir al-Qurtubi
  { file: "Tafsir al Qurtubi - Vol I.pdf", title: "Tafsir al-Qurtubi Vol. 1", author: "Imam al-Qurtubi", category: "tafsir", language: "en" },
  { file: "Tafsir al-Qurtubi Vol. 2.pdf", title: "Tafsir al-Qurtubi Vol. 2", author: "Imam al-Qurtubi", category: "tafsir", language: "en" },
  
  // Tafsir Ibn Kathir
  { file: "Tafsir Ibn Kathir all 10 volumes.pdf", title: "Tafsir Ibn Kathir (Complete)", author: "Ibn Kathir", category: "tafsir", language: "en" },
  
  // Hadith collections
  { file: "Mishkat full.pdf", title: "Mishkat al-Masabih", author: "al-Khatib al-Tabrizi", category: "hadith", language: "ar-en" },
  { file: "Riyad-us-Saliheen.pdf", title: "Riyad al-Salihin (English)", author: "Imam al-Nawawi", category: "hadith", language: "en" },
  { file: "Riyad-Us-Saliheen-ara.pdf", title: "Riyad al-Salihin (Arabic)", author: "Imam al-Nawawi", category: "hadith", language: "ar" },
  { file: "AL LULU WAL MARJAN English 1.pdf", title: "Al-Lu'lu' wal-Marjan", author: "Muhammad Fuad Abdul Baqi", category: "hadith", language: "en" },
  
  // Tasawwuf / Zuhd
  { file: "Az-Zuhd by Ibnul Qayyim Al-Jawzeeyah.pdf", title: "Az-Zuhd", author: "Ibn al-Qayyim", category: "tasawwuf", language: "en" },
];

async function main() {
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║          DIWAN — Batch Book Processing                  ║");
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log(`\nProcessing ${books.length} books from: ${BOOKS_DIR}\n`);
  
  let processed = 0;
  let failed = 0;
  
  for (const book of books) {
    const filePath = path.join(BOOKS_DIR, book.file);
    
    console.log(`\n[${ processed + failed + 1}/${books.length}] ${book.title}`);
    
    try {
      const cmd = [
        "node", "scripts/process-book.js",
        `"${filePath}"`,
        `--title "${book.title}"`,
        `--author "${book.author}"`,
        `--category ${book.category}`,
        `--language ${book.language}`,
      ].join(" ");
      
      execSync(cmd, { stdio: "inherit", cwd: process.cwd() });
      processed++;
    } catch (err) {
      console.error(`  ✗ Failed: ${err.message}`);
      failed++;
    }
  }
  
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Done. ${processed} processed, ${failed} failed.`);
}

main();
