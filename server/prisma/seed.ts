import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBusQuestions() {
  const existing = await prisma.busQuestion.count();
  if (existing > 0) {
    console.log(`BusQuestion already seeded (${existing} rows). Skipping.`);
    return;
  }

  const filePath = path.resolve(__dirname, '../../BUS_Questions.txt');
  if (!fs.existsSync(filePath)) {
    console.warn(`BUS_Questions.txt not found at ${filePath}. Skipping BUS seed.`);
    return;
  }

  const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/);
  const rows: {
    question: string;
    correctAnswer: string;
    distractor1: string;
    distractor2: string;
    distractor3: string;
    explanation: string | null;
  }[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length < 5) continue;
    rows.push({
      question: parts[0],
      correctAnswer: parts[1],
      distractor1: parts[2],
      distractor2: parts[3],
      distractor3: parts[4],
      explanation: parts[5] || null,
    });
  }

  if (rows.length > 0) {
    await prisma.busQuestion.createMany({ data: rows });
    console.log(`Seeded ${rows.length} BUS questions into BusQuestion.`);
  }
}

async function main() {
  await seedBusQuestions();
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
