import { NextRequest, NextResponse } from 'next/server';
import { getSession, getStudentForParent } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const trimester = parseInt(searchParams.get('trimester') || '2');

  let studentId: number | null = null;

  if (session.role === 'parent') {
    const student = await getStudentForParent(session.id);
    studentId = student?.id || null;
  } else if (session.role === 'eleve') {
    const student = await prisma.student.findUnique({ where: { userId: session.id } });
    studentId = student?.id || null;
  }

  if (!studentId) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 });

  const grades = await prisma.grade.findMany({
    where: { studentId, trimester },
    include: { subject: true },
    orderBy: { date: 'asc' },
  });

  // Group by subject
  const bySubject: Record<string, {
    subjectName: string;
    coefficient: number;
    teacher: string;
    grades: { value: number; type: string; label: string | null; date: Date }[];
    average: number;
  }> = {};

  for (const g of grades) {
    if (!bySubject[g.subject.name]) {
      bySubject[g.subject.name] = {
        subjectName: g.subject.name,
        coefficient: g.subject.coefficient,
        teacher: '',
        grades: [],
        average: 0,
      };
    }
    bySubject[g.subject.name].grades.push({
      value: g.value,
      type: g.type,
      label: g.label,
      date: g.date,
    });
  }

  // Calculate averages
  for (const s of Object.values(bySubject)) {
    const sum = s.grades.reduce((acc, g) => acc + g.value, 0);
    s.average = Math.round((sum / s.grades.length) * 10) / 10;
  }

  // Get teacher names
  const teacherLinks = await prisma.teacherClass.findMany({
    include: { teacher: true },
  });
  for (const link of teacherLinks) {
    const key = link.subject;
    if (bySubject[key]) {
      bySubject[key].teacher = `${link.teacher.firstName[0]}. ${link.teacher.lastName}`;
    }
  }

  // Overall average
  let totalWeighted = 0, totalCoeff = 0;
  for (const s of Object.values(bySubject)) {
    totalWeighted += s.average * s.coefficient;
    totalCoeff += s.coefficient;
  }
  const generalAverage = totalCoeff > 0 ? Math.round((totalWeighted / totalCoeff) * 10) / 10 : 0;

  return NextResponse.json({
    subjects: Object.values(bySubject),
    generalAverage,
    trimester,
  });
}

// POST: Teacher adds grades
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'enseignant') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const { grades } = await request.json();
  // grades: Array<{ studentId, subjectId, value, type, label, date }>

  for (const g of grades) {
    await prisma.grade.create({
      data: {
        studentId: g.studentId,
        subjectId: g.subjectId,
        value: g.value,
        maxValue: 20,
        type: g.type,
        label: g.label,
        trimester: 2,
        date: new Date(g.date),
      },
    });
  }

  return NextResponse.json({ success: true, count: grades.length });
}
