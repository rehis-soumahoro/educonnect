import { NextRequest, NextResponse } from 'next/server';
import { getSession, getStudentForParent } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const day = parseInt(searchParams.get('day') || '1');

  let classId: number | null = null;

  if (session.role === 'parent') {
    const student = await getStudentForParent(session.id);
    classId = student?.classId || null;
  } else if (session.role === 'eleve') {
    const student = await prisma.student.findUnique({ where: { userId: session.id } });
    classId = student?.classId || null;
  } else {
    classId = parseInt(searchParams.get('classId') || '0') || null;
  }

  if (!classId) return NextResponse.json({ error: 'Classe non trouvée' }, { status: 404 });

  const schedules = await prisma.schedule.findMany({
    where: { classId, dayOfWeek: day },
    orderBy: { startTime: 'asc' },
  });

  return NextResponse.json({
    schedules: schedules.map(s => ({
      id: s.id,
      subject: s.subject,
      teacher: s.teacher,
      room: s.room,
      startTime: s.startTime,
      endTime: s.endTime,
    })),
  });
}
