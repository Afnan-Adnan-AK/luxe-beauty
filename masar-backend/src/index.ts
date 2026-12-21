import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// ==================== 1. مسارات المنتجات (CRUD) ====================

// جلب جميع المنتجات مع تقييماتها
app.get('/api/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { reviews: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'فشل في جلب المنتجات' });
  }
});

// إضافة منتج جديد (لوحة التحكم)
app.post('/api/products', async (req, res) => {
  try {
    const { name, brand, description, price, category, imageUrl, shades, stock } = req.body;
    const product = await prisma.product.create({
      data: {
        name,
        brand,
        description,
        price: parseFloat(price),
        category,
        imageUrl,
        shades: Array.isArray(shades) ? shades : [],
        stock: parseInt(stock) || 10,
      },
    });
    res.status(201).json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'فشل في إضافة المنتج' });
  }
});

// تعديل منتج (لوحة التحكم)
app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, brand, description, price, category, imageUrl, shades, stock } = req.body;
    const updated = await prisma.product.update({
      where: { id },
      data: {
        name,
        brand,
        description,
        price: parseFloat(price),
        category,
        imageUrl,
        shades,
        stock: parseInt(stock),
      },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'فشل في تحديث المنتج' });
  }
});

// حذف منتج (لوحة التحكم)
app.delete('/api/products/:id', async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ message: 'تم حذف المنتج بنجاح' });
  } catch (error) {
    res.status(500).json({ error: 'فشل في حذف المنتج' });
  }
});

// ==================== 2. مسارات الطلبات (Orders) ====================

// جلب جميع الطلبات (لوحة التحكم) أو طلبات مستخدم محدد
app.get('/api/orders', async (req, res) => {
  try {
    const { userId } = req.query;
    const orders = await prisma.order.findMany({
      where: userId ? { userId: String(userId) } : undefined,
      include: {
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'فشل في جلب الطلبات' });
  }
});

// إنشاء طلب جديد مع خصم الكمية من المخزون
app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, customerPhone, address, items, userId, totalAmount } = req.body;

    if (!customerName || !customerPhone || !address || !items || items.length === 0) {
      return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
    }

    const calculatedTotal =
      totalAmount ??
      items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);

    const order = await prisma.order.create({
      data: {
        customerName,
        customerPhone,
        address,
        totalAmount: calculatedTotal,
        userId: userId || null,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            selectedShade: item.selectedShade || '',
          })),
        },
      },
      include: { items: true },
    });

    // تقليل المخزون لكل منتج تم شراؤه
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'فشل في إنشاء الطلب' });
  }
});

// تحديث حالة الطلب (لوحة التحكم)
app.patch('/api/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: 'فشل في تحديث حالة الطلب' });
  }
});

// ==================== 3. مسارات الحسابات (Auth) ====================

// إنشاء حساب جديد
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password, city, address, paymentMethod, cardLast4 } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'هذا البريد الإلكتروني مسجل مسبقاً' });
    }

    const user = await prisma.user.create({
      data: { name, email, phone, password, city, address, paymentMethod, cardLast4 },
    });

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'فشل في إنشاء الحساب' });
  }
});

// تسجيل الدخول
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ أثناء تسجيل الدخول' });
  }
});

// ==================== 4. مسارات التقييمات (Reviews) ====================

app.post('/api/products/:id/reviews', async (req, res) => {
  try {
    const { rating, comment, userName, userId } = req.body;
    const review = await prisma.review.create({
      data: {
        rating: Number(rating),
        comment,
        userName: userName || 'عميلة متميزة',
        productId: req.params.id,
        userId: userId || null,
      },
    });
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: 'فشل في إضافة التقييم' });
  }
});

// إنشاء أو تحديث حساب المدير الافتراضي للاختبار
app.post('/api/auth/setup-admin', async (req, res) => {
  try {
    const admin = await prisma.user.upsert({
      where: { email: 'admin@luxebeauty.com' },
      update: { role: 'ADMIN' },
      create: {
        name: 'مديرة المتجر',
        email: 'admin@luxebeauty.com',
        phone: '0500000000',
        password: 'admin123',
        city: 'الرياض',
        address: 'المقر الرئيسي',
        role: 'ADMIN',
      },
    });
    const { password: _, ...adminData } = admin;
    res.json(adminData);
  } catch (error) {
    res.status(500).json({ error: 'فشل في إعداد حساب المدير' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});