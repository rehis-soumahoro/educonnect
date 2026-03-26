import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET: List conversations or messages in a conversation
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const withUserId = searchParams.get('with');

  if (withUserId) {
    // Get messages in a specific conversation
    const otherId = parseInt(withUserId);
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: session.id, receiverId: otherId },
          { senderId: otherId, receiverId: session.id },
        ],
      },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: { select: { firstName: true, lastName: true } },
      },
    });

    // Mark as read
    await prisma.message.updateMany({
      where: { senderId: otherId, receiverId: session.id, read: false },
      data: { read: true },
    });

    return NextResponse.json({
      messages: messages.map(m => ({
        id: m.id,
        content: m.content,
        sent: m.senderId === session.id,
        senderName: `${m.sender.firstName} ${m.sender.lastName}`,
        createdAt: m.createdAt,
        read: m.read,
      })),
    });
  }

  // List conversations (grouped by other user)
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: session.id }, { receiverId: session.id }],
    },
    orderBy: { createdAt: 'desc' },
    include: {
      sender: { select: { id: true, firstName: true, lastName: true, role: true } },
      receiver: { select: { id: true, firstName: true, lastName: true, role: true } },
    },
  });

  // Group by conversation partner
  const conversations: Record<number, {
    userId: number;
    name: string;
    role: string;
    initials: string;
    lastMessage: string;
    lastTime: Date;
    unread: number;
  }> = {};

  for (const m of messages) {
    const other = m.senderId === session.id ? m.receiver : m.sender;
    if (!conversations[other.id]) {
      conversations[other.id] = {
        userId: other.id,
        name: `${other.firstName} ${other.lastName}`,
        role: other.role,
        initials: other.firstName[0] + other.lastName[0],
        lastMessage: m.content,
        lastTime: m.createdAt,
        unread: 0,
      };
    }
    if (m.senderId !== session.id && !m.read) {
      conversations[other.id].unread++;
    }
  }

  const sorted = Object.values(conversations).sort(
    (a, b) => new Date(b.lastTime).getTime() - new Date(a.lastTime).getTime()
  );

  return NextResponse.json({ conversations: sorted });
}

// POST: Send a message
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const { receiverId, content } = await request.json();

  const message = await prisma.message.create({
    data: {
      senderId: session.id,
      receiverId,
      content,
    },
  });

  return NextResponse.json({ message });
}
