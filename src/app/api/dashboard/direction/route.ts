import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'direction') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const totalStudents = await prisma.student.count();
  const totalTeachers = await prisma.user.count({ where: { role: 'enseignant', schoolId: session.schoolId } });

  // Payment stats
  const completedPayments = await prisma.payment.findMany({
    where: { schoolId: session.schoolId, status: 'completed' },
  });
  const totalCollected = completedPayments.reduce((s, p) => s + p.amount, 0);
  const expectedTotal = totalStudents * 495000;
  const collectionRate = expectedTotal > 0 ? Math.round((totalCollected / expectedTotal) * 100) : 0;

  // Absence rate (this month)
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const totalAbsences = await prisma.attendance.count({
    where: { status: 'absent', date: { gte: startOfMonth } },
  });
  const absenceRate = totalStudents > 0 ? Math.round((totalAbsences / totalStudents) * 100 * 10) / 10 : 0;

  // Classes with student counts
  const classes = await prisma.class.findMany({
    where: { schoolId: session.schoolId },
    include: { _count: { select: { students: true } } },
  });

  // Payment breakdown
  const allStudents = await prisma.student.findMany({ include: { payments: true } });
  let paidFull = 0, paidPartial = 0, unpaid = 0;
  for (const s of allStudents) {
    const paid = s.payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
    if (paid >= 495000) paidFull++;
    else if (paid > 0) paidPartial++;
    else unpaid++;
  }

  return NextResponse.json({
    stats: {
      totalStudents,
      totalTeachers,
      collectionRate,
      absenceRate,
    },
    classes: classes.map(c => ({
      id: c.id,
      name: c.name,
      studentCount: c._count.students,
    })),
    paymentBreakdown: {
      paidFull,
      paidPartial,
      unpaid,
      total: totalStudents,
    },
  });
}
