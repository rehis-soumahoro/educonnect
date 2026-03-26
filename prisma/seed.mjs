import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.message.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.parentStudent.deleteMany();
  await prisma.teacherClass.deleteMany();
  await prisma.student.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();
  await prisma.class.deleteMany();
  await prisma.school.deleteMany();

  const hash = (pw) => bcrypt.hashSync(pw, 10);

  // ============ School ============
  const school = await prisma.school.create({
    data: {
      name: 'Lycée Privé Sainte-Marie',
      city: 'Abidjan',
      address: 'Cocody, Rue des Jardins',
      phone: '+225 27 22 44 56 78',
    },
  });

  // ============ Classes ============
  const classe2ndeA = await prisma.class.create({ data: { name: '2nde A', level: '2nde', schoolId: school.id } });
  const classe2ndeB = await prisma.class.create({ data: { name: '2nde B', level: '2nde', schoolId: school.id } });
  const classe1ereA = await prisma.class.create({ data: { name: '1ère A', level: '1ere', schoolId: school.id } });

  // ============ Subjects ============
  const maths = await prisma.subject.create({ data: { name: 'Mathématiques', coefficient: 5 } });
  const francais = await prisma.subject.create({ data: { name: 'Français', coefficient: 4 } });
  const anglais = await prisma.subject.create({ data: { name: 'Anglais', coefficient: 3 } });
  const svt = await prisma.subject.create({ data: { name: 'SVT', coefficient: 3 } });
  const physique = await prisma.subject.create({ data: { name: 'Physique-Chimie', coefficient: 3 } });

  // ============ Users ============

  // Direction
  const dirUser = await prisma.user.create({
    data: {
      email: 'direction@saintemarie.ci',
      phone: '+22507001122',
      password: hash('admin123'),
      firstName: 'Ibrahim',
      lastName: 'Touré',
      role: 'direction',
      schoolId: school.id,
    },
  });

  // Teachers
  const teacherDiallo = await prisma.user.create({
    data: {
      email: 'diallo@saintemarie.ci',
      phone: '+22507112233',
      password: hash('prof123'),
      firstName: 'Boubacar',
      lastName: 'Diallo',
      role: 'enseignant',
      schoolId: school.id,
    },
  });

  const teacherAka = await prisma.user.create({
    data: {
      email: 'aka@saintemarie.ci',
      phone: '+22507223344',
      password: hash('prof123'),
      firstName: 'Marie',
      lastName: 'Aka',
      role: 'enseignant',
      schoolId: school.id,
    },
  });

  const teacherTraore = await prisma.user.create({
    data: {
      email: 'traore@saintemarie.ci',
      phone: '+22507334455',
      password: hash('prof123'),
      firstName: 'Salimata',
      lastName: 'Traoré',
      role: 'enseignant',
      schoolId: school.id,
    },
  });

  const teacherYao = await prisma.user.create({
    data: {
      email: 'yao@saintemarie.ci',
      phone: '+22507445566',
      password: hash('prof123'),
      firstName: 'Marc',
      lastName: 'Yao',
      role: 'enseignant',
      schoolId: school.id,
    },
  });

  // Link teachers to classes
  await prisma.teacherClass.createMany({
    data: [
      { teacherId: teacherDiallo.id, classId: classe2ndeA.id, subject: 'Mathématiques' },
      { teacherId: teacherDiallo.id, classId: classe2ndeB.id, subject: 'Mathématiques' },
      { teacherId: teacherDiallo.id, classId: classe1ereA.id, subject: 'Mathématiques' },
      { teacherId: teacherAka.id, classId: classe2ndeA.id, subject: 'Français' },
      { teacherId: teacherAka.id, classId: classe2ndeB.id, subject: 'Français' },
      { teacherId: teacherTraore.id, classId: classe2ndeA.id, subject: 'SVT' },
      { teacherId: teacherYao.id, classId: classe2ndeA.id, subject: 'Physique-Chimie' },
    ],
  });

  // Students
  const studentUsers = [
    { firstName: 'Amadou', lastName: 'Koné', mat: 'MAT-2024-0147', classId: classe2ndeA.id },
    { firstName: 'Fatou', lastName: 'Ouattara', mat: 'MAT-2024-0203', classId: classe2ndeA.id },
    { firstName: 'Yao', lastName: 'Coulibaly', mat: 'MAT-2024-0089', classId: classe2ndeA.id },
    { firstName: 'Mariam', lastName: 'Bamba', mat: 'MAT-2024-0312', classId: classe2ndeA.id },
    { firstName: 'Seydou', lastName: 'Konaté', mat: 'MAT-2024-0178', classId: classe2ndeA.id },
  ];

  const students = [];
  for (const s of studentUsers) {
    const user = await prisma.user.create({
      data: {
        email: `${s.firstName.toLowerCase()}.${s.lastName.toLowerCase()}@eleve.saintemarie.ci`,
        password: hash('eleve123'),
        firstName: s.firstName,
        lastName: s.lastName,
        role: 'eleve',
        schoolId: school.id,
      },
    });
    const student = await prisma.student.create({
      data: {
        matricule: s.mat,
        userId: user.id,
        classId: s.classId,
      },
    });
    students.push(student);
  }

  // Parent (Mme Koné — parent of Amadou)
  const parentKone = await prisma.user.create({
    data: {
      phone: '+22507894512',
      password: hash('parent123'),
      firstName: 'Aïssatou',
      lastName: 'Koné',
      role: 'parent',
      schoolId: school.id,
    },
  });

  await prisma.parentStudent.create({
    data: { parentId: parentKone.id, studentId: students[0].id },
  });

  // ============ Grades ============
  const amadou = students[0];
  const gradeData = [
    { studentId: amadou.id, subjectId: maths.id, value: 15, type: 'DS', label: 'DS n°1', date: '2026-02-03' },
    { studentId: amadou.id, subjectId: maths.id, value: 13, type: 'Interrogation', label: 'Interrogation', date: '2026-02-18' },
    { studentId: amadou.id, subjectId: maths.id, value: 15, type: 'DS', label: 'DS n°2', date: '2026-03-14' },
    { studentId: amadou.id, subjectId: francais.id, value: 10, type: 'DS', label: 'Dissertation', date: '2026-02-05' },
    { studentId: amadou.id, subjectId: francais.id, value: 12, type: 'DS', label: 'Commentaire', date: '2026-02-25' },
    { studentId: amadou.id, subjectId: francais.id, value: 11, type: 'DS', label: 'Dissertation', date: '2026-03-12' },
    { studentId: amadou.id, subjectId: anglais.id, value: 14, type: 'Oral', label: 'Oral', date: '2026-02-10' },
    { studentId: amadou.id, subjectId: anglais.id, value: 13, type: 'DS', label: 'Writing', date: '2026-02-28' },
    { studentId: amadou.id, subjectId: anglais.id, value: 14, type: 'Oral', label: 'Oral', date: '2026-03-10' },
    { studentId: amadou.id, subjectId: svt.id, value: 14, type: 'TP', label: 'TP', date: '2026-02-07' },
    { studentId: amadou.id, subjectId: svt.id, value: 12, type: 'DS', label: 'DS', date: '2026-03-03' },
    { studentId: amadou.id, subjectId: physique.id, value: 10, type: 'TP', label: 'TP', date: '2026-02-12' },
    { studentId: amadou.id, subjectId: physique.id, value: 8, type: 'DS', label: 'DS', date: '2026-03-06' },
  ];

  // Also add grades for other students
  for (let i = 1; i < students.length; i++) {
    const s = students[i];
    const baseScores = [12, 14, 9, 16, 11];
    gradeData.push(
      { studentId: s.id, subjectId: maths.id, value: baseScores[i] + 1, type: 'DS', label: 'DS n°1', date: '2026-02-03' },
      { studentId: s.id, subjectId: maths.id, value: baseScores[i] - 1, type: 'DS', label: 'DS n°2', date: '2026-03-14' },
      { studentId: s.id, subjectId: francais.id, value: baseScores[i], type: 'DS', label: 'Dissertation', date: '2026-03-12' },
    );
  }

  for (const g of gradeData) {
    await prisma.grade.create({
      data: {
        ...g,
        maxValue: 20,
        trimester: 2,
        date: new Date(g.date),
      },
    });
  }

  // ============ Attendance ============
  await prisma.attendance.createMany({
    data: [
      { studentId: amadou.id, date: new Date('2026-03-10'), status: 'absent', justified: true, subject: 'Français' },
      { studentId: amadou.id, date: new Date('2026-03-17'), status: 'absent', justified: false, subject: 'SVT' },
      { studentId: students[2].id, date: new Date('2026-03-26'), status: 'absent', justified: false, subject: 'Mathématiques' },
      { studentId: students[4].id, date: new Date('2026-03-26'), status: 'late', justified: false, subject: 'Mathématiques' },
    ],
  });

  // ============ Payments ============
  await prisma.payment.createMany({
    data: [
      { studentId: amadou.id, schoolId: school.id, amount: 165000, method: 'orange_money', status: 'completed', reference: 'EDU-2026-05412', trimester: 1, createdAt: new Date('2025-10-15') },
      { studentId: amadou.id, schoolId: school.id, amount: 165000, method: 'wave', status: 'completed', reference: 'EDU-2026-06830', trimester: 2, createdAt: new Date('2026-01-20') },
    ],
  });

  // ============ Messages ============
  await prisma.message.createMany({
    data: [
      { senderId: teacherDiallo.id, receiverId: parentKone.id, content: 'Bonjour Mme Koné,', createdAt: new Date('2026-03-24T14:30:00') },
      { senderId: teacherDiallo.id, receiverId: parentKone.id, content: 'Les notes du DS de maths sont disponibles. Amadou a obtenu 15/20, c\'est un bon résultat. Il progresse bien ce trimestre.', createdAt: new Date('2026-03-24T14:32:00') },
      { senderId: parentKone.id, receiverId: teacherDiallo.id, content: 'Bonjour M. Diallo, merci beaucoup pour cette bonne nouvelle ! Nous sommes contents de ses progrès.', createdAt: new Date('2026-03-24T14:45:00') },
      { senderId: parentKone.id, receiverId: teacherDiallo.id, content: 'Est-ce qu\'il y a des points sur lesquels il devrait travailler davantage ?', createdAt: new Date('2026-03-24T14:46:00') },
      { senderId: teacherDiallo.id, receiverId: parentKone.id, content: 'Il pourrait renforcer la géométrie dans l\'espace. Je lui ai donné des exercices supplémentaires. Ils sont disponibles dans l\'espace cours.', createdAt: new Date('2026-03-24T15:02:00') },
      { senderId: dirUser.id, receiverId: parentKone.id, content: 'Rappel : le conseil de classe est prévu pour le 28 mars à 15h.', read: false, createdAt: new Date('2026-03-23T09:00:00') },
      { senderId: teacherAka.id, receiverId: parentKone.id, content: 'Le devoir de français sera à rendre pour vendredi prochain.', read: true, createdAt: new Date('2026-03-22T10:15:00') },
      { senderId: teacherTraore.id, receiverId: parentKone.id, content: 'Amadou a fait un excellent TP cette semaine, félicitations !', read: true, createdAt: new Date('2026-03-22T11:00:00') },
      { senderId: teacherYao.id, receiverId: parentKone.id, content: 'Je souhaiterais discuter des résultats d\'Amadou en physique-chimie.', read: true, createdAt: new Date('2026-03-20T08:30:00') },
    ],
  });

  // ============ Notifications ============
  await prisma.notification.createMany({
    data: [
      { userId: parentKone.id, title: 'Absence non justifiée', body: 'Absence non justifiée le 17 mars en SVT', type: 'absence', read: false, createdAt: new Date('2026-03-24') },
      { userId: parentKone.id, title: 'Rappel scolarité', body: 'Échéance scolarité 3e trimestre le 31 mars', type: 'payment', read: false, createdAt: new Date('2026-03-23') },
      { userId: parentKone.id, title: 'Conseil de classe', body: 'Conseil de classe le 28 mars à 15h', type: 'event', read: false, createdAt: new Date('2026-03-21') },
    ],
  });

  // ============ Schedule ============
  const scheduleData = [
    // Lundi (1)
    { classId: classe2ndeA.id, subject: 'Français', teacher: 'Mme Aka', room: 'Salle 108', dayOfWeek: 1, startTime: '07:30', endTime: '09:30' },
    { classId: classe2ndeA.id, subject: 'Mathématiques', teacher: 'M. Diallo', room: 'Salle 204', dayOfWeek: 1, startTime: '10:00', endTime: '12:00' },
    { classId: classe2ndeA.id, subject: 'Anglais', teacher: 'Mr. Johnson', room: 'Salle 105', dayOfWeek: 1, startTime: '13:00', endTime: '15:00' },
    // Mardi (2)
    { classId: classe2ndeA.id, subject: 'SVT', teacher: 'Mme Traoré', room: 'Salle 301', dayOfWeek: 2, startTime: '07:30', endTime: '09:30' },
    { classId: classe2ndeA.id, subject: 'Physique-Chimie', teacher: 'M. Yao', room: 'Labo 3', dayOfWeek: 2, startTime: '10:00', endTime: '12:00' },
    { classId: classe2ndeA.id, subject: 'Français', teacher: 'Mme Aka', room: 'Salle 108', dayOfWeek: 2, startTime: '13:00', endTime: '15:00' },
    // Mercredi (3)
    { classId: classe2ndeA.id, subject: 'Mathématiques', teacher: 'M. Diallo', room: 'Salle 204', dayOfWeek: 3, startTime: '07:30', endTime: '09:30' },
    { classId: classe2ndeA.id, subject: 'Anglais', teacher: 'Mr. Johnson', room: 'Salle 105', dayOfWeek: 3, startTime: '10:00', endTime: '12:00' },
    // Jeudi (4)
    { classId: classe2ndeA.id, subject: 'Mathématiques', teacher: 'M. Diallo', room: 'Salle 204', dayOfWeek: 4, startTime: '07:30', endTime: '09:30' },
    { classId: classe2ndeA.id, subject: 'Français', teacher: 'Mme Aka', room: 'Salle 108', dayOfWeek: 4, startTime: '10:00', endTime: '12:00' },
    { classId: classe2ndeA.id, subject: 'Physique-Chimie', teacher: 'M. Yao', room: 'Labo 3', dayOfWeek: 4, startTime: '13:00', endTime: '15:00' },
    { classId: classe2ndeA.id, subject: 'SVT', teacher: 'Mme Traoré', room: 'Salle 301', dayOfWeek: 4, startTime: '15:15', endTime: '17:15' },
    // Vendredi (5)
    { classId: classe2ndeA.id, subject: 'Français', teacher: 'Mme Aka', room: 'Salle 108', dayOfWeek: 5, startTime: '07:30', endTime: '09:30' },
    { classId: classe2ndeA.id, subject: 'SVT', teacher: 'Mme Traoré', room: 'Labo 2', dayOfWeek: 5, startTime: '10:00', endTime: '12:00' },
    { classId: classe2ndeA.id, subject: 'Mathématiques', teacher: 'M. Diallo', room: 'Salle 204', dayOfWeek: 5, startTime: '13:00', endTime: '15:00' },
    // Samedi (6)
    { classId: classe2ndeA.id, subject: 'Anglais', teacher: 'Mr. Johnson', room: 'Salle 105', dayOfWeek: 6, startTime: '07:30', endTime: '09:30' },
    { classId: classe2ndeA.id, subject: 'Physique-Chimie', teacher: 'M. Yao', room: 'Labo 3', dayOfWeek: 6, startTime: '10:00', endTime: '12:00' },
  ];

  await prisma.schedule.createMany({ data: scheduleData });

  console.log('✅ Database seeded successfully!');
  console.log('');
  console.log('📋 Comptes de démonstration :');
  console.log('  Direction : direction@saintemarie.ci / admin123');
  console.log('  Enseignant : diallo@saintemarie.ci / prof123');
  console.log('  Parent : +22507894512 / parent123');
  console.log('  Élève : amadou.koné@eleve.saintemarie.ci / eleve123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
