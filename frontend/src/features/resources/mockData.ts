// SAMPLE DATA. Every record is fictional and implies no publisher, licence or partnership.
import type { Resource, ResourceLanguage, Taxonomy, Term } from "./types";

const term = (slug: string, en: string, km: string): Term => ({ slug, name: { en, km } });

export const taxonomy: Taxonomy = {
  subjects: [
    term("mathematics", "Mathematics", "គណិតវិទ្យា"),
    term("science", "Science", "វិទ្យាសាស្ត្រ"),
    term("khmer", "Khmer literature", "អក្សរសាស្ត្រខ្មែរ"),
    term("english", "English", "ភាសាអង់គ្លេស"),
    term("social-studies", "Social studies", "សិក្សាសង្គម"),
    term("ict", "Computer skills", "ជំនាញកុំព្យូទ័រ"),
  ],
  categories: [
    term("textbook", "Textbooks", "សៀវភៅសិក្សា"),
    term("notes", "Lesson notes", "កំណត់ត្រាមេរៀន"),
    term("exercises", "Exercises", "លំហាត់"),
    term("reference", "Reference", "ឯកសារយោង"),
  ],
  levels: [
    term("primary", "Primary", "បឋមសិក្សា"),
    term("lower-secondary", "Lower secondary", "មធ្យមសិក្សាបឋមភូមិ"),
    term("upper-secondary", "Upper secondary", "មធ្យមសិក្សាទុតិយភូមិ"),
    term("higher", "Higher education", "ឧត្តមសិក្សា"),
  ],
};

type Row = [title: string, language: ResourceLanguage, subject: string, category: string, level: string];

const rows: Row[] = [
  ["Counting and Number Patterns", "en", "mathematics", "textbook", "primary"],
  ["មូលដ្ឋានគ្រឹះនៃពិជគណិត", "km", "mathematics", "notes", "lower-secondary"],
  ["Geometry Practice Book", "en", "mathematics", "exercises", "lower-secondary"],
  ["លំហាត់អនុគមន៍", "km", "mathematics", "exercises", "upper-secondary"],
  ["Introduction to Statistics", "en", "mathematics", "textbook", "higher"],
  ["Plants Around Us", "bilingual", "science", "textbook", "primary"],
  ["កំណត់ត្រារូបវិទ្យា៖ ចលនា", "km", "science", "notes", "upper-secondary"],
  ["Chemistry Lab Safety", "en", "science", "reference", "upper-secondary"],
  ["The Human Body", "en", "science", "notes", "lower-secondary"],
  ["វិទ្យាសាស្ត្របរិស្ថាន", "km", "science", "textbook", "lower-secondary"],
  ["អានរឿងខ្លី", "km", "khmer", "textbook", "primary"],
  ["វេយ្យាករណ៍ខ្មែរ", "km", "khmer", "reference", "lower-secondary"],
  ["លំហាត់តែងសេចក្តី", "km", "khmer", "exercises", "upper-secondary"],
  ["កំណាព្យខ្មែរ", "km", "khmer", "notes", "upper-secondary"],
  ["First English Words", "bilingual", "english", "textbook", "primary"],
  ["Everyday English Conversation", "bilingual", "english", "notes", "lower-secondary"],
  ["English Grammar Exercises", "en", "english", "exercises", "upper-secondary"],
  ["Academic Writing Guide", "en", "english", "reference", "higher"],
  ["Short Stories for Beginners", "en", "english", "textbook", "lower-secondary"],
  ["ភូមិវិទ្យាកម្ពុជា", "km", "social-studies", "textbook", "lower-secondary"],
  ["World History Timeline", "en", "social-studies", "reference", "upper-secondary"],
  ["កំណត់ត្រាសីលធម៌", "km", "social-studies", "notes", "primary"],
  ["Reading Maps", "bilingual", "social-studies", "exercises", "primary"],
  ["Basics of Economics", "en", "social-studies", "textbook", "higher"],
  ["Using a Computer Safely", "bilingual", "ict", "notes", "primary"],
  ["ការប្រើប្រាស់អ៊ីនធឺណិត", "km", "ict", "textbook", "lower-secondary"],
  ["Spreadsheet Exercises", "en", "ict", "exercises", "upper-secondary"],
  ["Introduction to Programming", "en", "ict", "textbook", "higher"],
  ["Keyboard Shortcuts Sheet", "en", "ict", "reference", "upper-secondary"],
  ["ការគិតបែបកុំព្យូទ័រ", "km", "ict", "notes", "upper-secondary"],
];

export const mockResources: Resource[] = rows.map(
  ([title, language, subject, category, level], index) => {
    const textLanguage = language === "km" ? "km" : "en";
    return {
      slug: `sample-${index + 1}`,
      title,
      textLanguage,
      description: textLanguage === "km" ? "ឯកសារគំរូសម្រាប់ការអភិវឌ្ឍ។" : "A sample record used during development.",
      author: textLanguage === "km" ? "អ្នកនិពន្ធគំរូ" : "Sample Author",
      language,
      category,
      subject,
      levels: [level],
      source: "Sample source",
      attribution: textLanguage === "km" ? "អ្នកនិពន្ធគំរូ" : "Sample Author",
      licence: "Sample licence",
      fileSizeBytes: 600_000 + ((index * 7) % 23) * 250_000,
      year: 2025 - ((index * 3) % 5),
      publishedAt: new Date(Date.UTC(2026, 0, 1 + ((index * 7) % rows.length) * 11)).toISOString().slice(0, 10),
    };
  },
);
