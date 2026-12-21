import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('💄 جاري إضافة منتجات المكياج والتجميل للمتجر...');

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: [
      {
        name: 'أحمر شفاه مخملي مطفي - Velvet Matte',
        brand: 'Luxe Beauty',
        description: 'تركيبة كريمية غنية بالفيتامينات تمنح الشفاه لوناً غنياً وثباتاً يدوم حتى 12 ساعة دون جفاف.',
        price: 115.0,
        category: 'شفاه',
        imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
        shades: ['#B84A58', '#D97B84', '#8F2D3B', '#C98276'],
        stock: 25,
      },
      {
        name: 'كريم أساس مضيء بتغطية متكاملة - Silk Glow',
        brand: 'Aura Cosmetics',
        description: 'كريم أساس خفيف الوزن يندمج بسلاسة مع البشرة ليمنحكِ إشراقة طبيعية وتغطية قابلة للبناء.',
        price: 185.0,
        category: 'وجه',
        imageUrl: 'https://images.unsplash.com/photo-1631730486572-226d1f595b68?auto=format&fit=crop&w=800&q=80',
        shades: ['#F3D2B3', '#E5B88F', '#C9936B', '#9E6843'],
        stock: 18,
      },
      {
        name: 'باليت ظلال عيون دافئة - Desert Rose',
        brand: 'Luxe Beauty',
        description: 'مجموعة من 12 لوناً متناغماً بين المطفي واللامع بصبغة عالية وسهولة فائقة في الدمج.',
        price: 220.0,
        category: 'عيون',
        imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80',
        shades: ['#C48A78', '#8E5A4E', '#E3B8A6'],
        stock: 14,
      },
      {
        name: 'أحمر خدود سائل بلمسة ندية - Dewy Blush',
        brand: 'Glow Lab',
        description: 'بلاشر سائل يمنح الخدين تورداً صحياً وطبيعياً بقطرة واحدة فقط ويدوم طوال اليوم.',
        price: 130.0,
        category: 'وجه',
        imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
        shades: ['#E87A86', '#F29B87', '#C75B6B'],
        stock: 20,
      },
      {
        name: 'ماسكارا تكثيف وتطويل الرموش - Lash Lift',
        brand: 'Aura Cosmetics',
        description: 'فرشاة مصممة بدقة لرفع الرموش من الجذور ومنحها كثافة مضاعفة دون تكتل.',
        price: 98.0,
        category: 'عيون',
        imageUrl: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80',
        shades: ['#1A1A1A', '#3D2B24'],
        stock: 30,
      },
      {
        name: 'سيروم الهيالورونيك لترطيب البشرة - Hydra Pure',
        brand: 'Glow Lab',
        description: 'سيروم مركز لترطيب البشرة بعمق وتهيئتها قبل المكياج لمظهر ناعم وممتلئ.',
        price: 160.0,
        category: 'عناية بالبشرة',
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
        shades: ['#E0F2FE'],
        stock: 15,
      },
    ],
  });

  console.log('✅ تم إدخال جميع منتجات المكياج بنجاح!');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });