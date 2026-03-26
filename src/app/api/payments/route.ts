import { NextRequest, NextResponse } from 'next/server';
import { getSession, getStudentForParent } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const student = await getStudentForParent(session.id);
  if (!student) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 });

  const payments = await prisma.payment.findMany({
    where: { studentId: student.id },
    orderBy: { createdAt: 'desc' },
  });

  const totalPaid = payments
    .filter(p => p.status === 'completed')
    .reduce((s, p) => s + p.amount, 0);
  const totalDue = 495000;

  return NextResponse.json({
    student: {
      firstName: student.user.firstName,
      lastName: student.user.lastName,
      className: student.class.name,
    },
    totalDue,
    totalPaid,
    remaining: totalDue - totalPaid,
    payments: payments.map(p => ({
      id: p.id,
      amount: p.amount,
      method: p.method,
      status: p.status,
      reference: p.reference,
      trimester: p.trimester,
      date: p.createdAt,
    })),
  });
}

// POST: Initiate payment
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const student = await getStudentForParent(session.id);
  if (!student) return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 });

  const { amount, method, phone } = await request.json();

  const reference = `EDU-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`;

  const payment = await prisma.payment.create({
    data: {
      studentId: student.id,
      schoolId: session.schoolId,
      amount: parseInt(amount),
      method,
      phone,
      reference,
      status: 'completed', // In production, this would be 'pending' until confirmed by mobile money API
      trimester: 3,
    },
  });

  return NextResponse.json({
    success: true,
    payment: {
      reference: payment.reference,
      amount: payment.amount,
      method: payment.method,
      status: payment.status,
    },
  });
}
