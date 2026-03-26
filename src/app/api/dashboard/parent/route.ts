import { NextResponse } from 'next/server';
import { getSession, getStudentForParent } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const student = await getStudentForParent(session.id);
  if (!student) return NextResponse.json({ error: 'Aucun élève trouvé' }, { status: 404 });

  // Get grades
  const grades = await prisma.grade.findMany({
    where: { studentId: student.id, trimester: 2 },
    include: { subject: true },
    orderBy: { date: 'desc' },
  });

  // Compute average
  let totalWeighted = 0, totalCoeff = 0;
  const subjectAverages: Record<number, { sum: number; count: number; coeff: number; name: string }> = {};
  for (const g of grades) {
    if (!subjectAverages[g.subjectId]) {
      subjectAverages[g.subjectId] = { sum: 0, count: 0, coeff: g.subject.coefficient, name: g.subject.name };
    }
    subjectAverages[g.subjectId].sum += g.value;
    subjectAverages[g.subjectId].count += 1;
  }
  for (const sa of Object.values(subjectAverages)) {
    const avg = sa.sum / sa.count;
    totalWeighted += avg * sa.coeff;
    totalCoeff += sa.coeff;
  }
  const average = totalCoeff > 0 ? Math.round((totalWeighted / totalCoeff) * 10) / 10 : 0;

  // Absences this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const absences = await prisma.attendance.findMany({
    where: { studentId: student.id, date: { gte: startOfMonth }, status: { not: 'present' } },
  });
  const justified = absences.filter(a => a.justified).length;
  const unjustified = absences.filter(a => !a.justified).length;

  // Payments
  const payments = await prisma.payment.findMany({
    where: { studentId: student.id, status: 'completed' },
  });
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalDue = 495000; // Annual tuition
  const paymentPercent = Math.round((totalPaid / totalDue) * 100);

  // Recent grades (last 5)
  const recentGrades = grades.slice(0, 5).map(g => ({
    id: g.id,
    subject: g.subject.name,
    type: g.type,
    label: g.label,
    value: g.value,
    maxValue: g.maxValue,
    date: g.date,
  }));

  // Notifications
  const notifications = await prisma.notification.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return NextResponse.json({
    student: {
      firstName: student.user.firstName,
      lastName: student.user.lastName,
      className: student.class.name,
      matricule: student.matricule,
    },
    stats: {
      average,
      absences: justified + unjustified,
      justified,
      unjustified,
      rank: 8, // Simplified — would need class-wide calculation
      classSize: 45,
      paymentPercent,
      totalPaid,
      totalDue,
      remaining: totalDue - totalPaid,
    },
    recentGrades,
    notifications,
  });
}
