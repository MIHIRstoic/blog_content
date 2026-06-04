
import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { Hono } from 'hono';
import { sign, verify } from 'hono/jwt';
import { signinInput, signupInput, createPostInput, updatePostInput } from '@100xdevs/common-app';

const prisma = new PrismaClient().$extends(withAccelerate());

const app = new Hono<{
  Bindings: {
    DATABASE_URL: string;
    JWT_SECRET: string;
  };
  Variables: {
    userId: string;
  };
}>();

// Auth routes
app.use('/api/v1/auth/*', async (c, next) => {
  const jwt = c.req.header('Authorization');
  if (!jwt) {
    c.status(401);
    return c.json({ error: 'unauthorized' });
  }
  const token = jwt.split(' ')[1];
  const payload = await verify(token, c.env.JWT_SECRET, { alg: 'HS256' });
  if (!payload) {
    c.status(401);
    return c.json({ error: 'unauthorized' });
  }
  c.set('userId', payload.id as string);
  await next();
});

app.post('/api/v1/signup', async (c) => {
  const body = await c.req.json();
  const { success, data } = signupInput.safeParse(body);
  if (!success) {
    c.status(400);
    return c.json({ error: 'invalid input' });
  }
  try {
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: data.password,
      },
    });
    const jwt = await sign({ id: user.id }, c.env.JWT_SECRET);
    return c.json({ jwt });
  } catch (e) {
    c.status(403);
    return c.json({ error: 'error while signing up' });
  }
});

app.post('/api/v1/signin', async (c) => {
  const body = await c.req.json();
  const { success, data } = signinInput.safeParse(body);
  if (!success) {
    c.status(400);
    return c.json({ error: 'invalid input' });
  }
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (!user) {
    c.status(403);
    return c.json({ error: 'user not found' });
  }
  const jwt = await sign({ id: user.id }, c.env.JWT_SECRET);
  return c.json({ jwt });
});

// Blog routes
app.get('/api/v1/blog/:id', async (c) => {
  const id = c.req.param('id');
  const post = await prisma.post.findUnique({
    where: {
      id,
    },
  });
  return c.json(post);
});

app.post('/api/v1/blog', async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json();
  const { success, data } = createPostInput.safeParse(body);
  if (!success) {
    c.status(400);
    return c.json({ error: 'invalid input' });
  }
  const post = await prisma.post.create({
    data: {
      title: data.title,
      content: data.content,
      authorId: userId,
    },
  });
  return c.json({
    id: post.id,
  });
});

app.put('/api/v1/blog', async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json();
  const { success, data } = updatePostInput.safeParse(body);
  if (!success || typeof body.id !== 'string') {
    c.status(400);
    return c.json({ error: 'invalid input' });
  }
  await prisma.post.update({
    where: {
      id: body.id,
      authorId: userId,
    },
    data: {
      title: data.title,
      content: data.content,
    },
  });
  return c.text('updated post');
});

export default app;



