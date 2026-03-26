import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET: Get students for attendance (teacher)
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'enseignant') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const classId = parseInt(searchParams.get('classId') || '0');

  if (!classId) {
    // Return teacher's classes
    const classes = await prisma.teacherClass.findMany({
      where: { teacherId: session.id },
      include: { class: true },
    });
    return NextResponse.json({
      classes: classes.map(c => ({ id: c.class.id, name: c.class.name, subject: c.subject })),
    });
  }

  const students = await prisma.student.findMany({
    where: { classId },
    include: { user: true },
    orderBy: { user: { lastName: 'asc' } },
  });

  // Get today's attendance
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const attendances = await prisma.attendance.findMany({
    where: {
      studentId: { in: students.map(s => s.id) },
      date: { gte: today, lt: tomorrow },
    },
  });

  const attendanceMap: Record<number, string> = {};
  for (const a of attendances) {
    attendanceMap[a.studentId] = a.status;
  }

  return NextResponse.json({
    students: students.map(s => ({
      id: s.id,
      matricule: s.matricule,
      firstName: s.user.firstName,
      lastName: s.user.lastName,
      initials: s.user.firstName[0] + s.user.lastName[0],
      status: attendanceMap[s.id] || 'present',
    })),
  });
}

// POST: Save attendance
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'enseignant') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const { records, subject } = await request.json();
  // records: Array<{ studentId, status }>

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  for (const r of records) {
    // Upsert: delete existing then create
    await prisma.attendance.deleteMany({
      where: {
        studentId: r.studentId,
        date: { gte: today, lt: tomorrow },
        subject,
      },
    });

    if (r.status !== 'present') {
      await prisma.attendance.create({
        data: {
          studentId: r.studentId,
          date: today,
          status: r.status,
          subject,
        },
      });
    }
  }

  return NextResponse.json({ success: true });
}
