const request = require('supertest');
const express = require('express');
const taskRoutes = require('../src/routes/tasks');
const taskService = require('../src/services/taskService');

const app = express();
app.use(express.json());
app.use('/tasks', taskRoutes);

beforeEach(() => {
  taskService._reset();
});

describe('Task API - Integration Tests', () => {

  test('GET /tasks - should return all tasks', async () => {
    taskService.create({ title: 'Task 1' });

    const res = await request(app).get('/tasks');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  test('GET /tasks?status=todo', async () => {
    taskService.create({ title: 'T1', status: 'todo' });
    taskService.create({ title: 'T2', status: 'done' });

    const res = await request(app).get('/tasks?status=todo');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  test('GET /tasks with pagination', async () => {
    for (let i = 1; i <= 15; i++) {
      taskService.create({ title: `Task ${i}` });
    }

    const res = await request(app).get('/tasks?page=1&limit=10');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(10);
  });

  test('POST /tasks - valid input', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'New Task' });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('New Task');
  });

  test('POST /tasks - invalid input', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: '' });

    expect(res.statusCode).toBe(400);
  });

  test('PUT /tasks/:id - update task', async () => {
    const task = taskService.create({ title: 'Old' });

    const res = await request(app)
      .put(`/tasks/${task.id}`)
      .send({ title: 'Updated' });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Updated');
  });

  test('PUT /tasks/:id - not found', async () => {
    const res = await request(app)
      .put('/tasks/invalid-id')
      .send({ title: 'Updated' });

    expect(res.statusCode).toBe(404);
  });

  test('DELETE /tasks/:id - success', async () => {
    const task = taskService.create({ title: 'Delete Me' });

    const res = await request(app)
      .delete(`/tasks/${task.id}`);

    expect(res.statusCode).toBe(204);
  });

  test('DELETE /tasks/:id - not found', async () => {
    const res = await request(app)
      .delete('/tasks/invalid-id');

    expect(res.statusCode).toBe(404);
  });

  test('PATCH /tasks/:id/complete', async () => {
    const task = taskService.create({ title: 'Complete Me' });

    const res = await request(app)
      .patch(`/tasks/${task.id}/complete`);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('done');
  });

  test('PATCH /tasks/:id/complete - not found', async () => {
    const res = await request(app)
      .patch('/tasks/invalid-id/complete');

    expect(res.statusCode).toBe(404);
  });

  test('PATCH /tasks/:id/assign - success', async () => {
  const task = taskService.create({ title: 'Assign Me' });

  const res = await request(app)
    .patch(`/tasks/${task.id}/assign`)
    .send({ assignee: 'John' });

  expect(res.statusCode).toBe(200);
  expect(res.body.assignee).toBe('John');
});

test('PATCH /tasks/:id/assign - empty assignee', async () => {
  const task = taskService.create({ title: 'Assign Me' });

  const res = await request(app)
    .patch(`/tasks/${task.id}/assign`)
    .send({ assignee: '' });

  expect(res.statusCode).toBe(400);
});

test('PATCH /tasks/:id/assign - task not found', async () => {
  const res = await request(app)
    .patch('/tasks/invalid-id/assign')
    .send({ assignee: 'John' });

  expect(res.statusCode).toBe(404);
});

test('PATCH /tasks/:id/assign - trims assignee', async () => {
  const task = taskService.create({ title: 'Assign Me' });

  const res = await request(app)
    .patch(`/tasks/${task.id}/assign`)
    .send({ assignee: '   John   ' });

  expect(res.body.assignee).toBe('John');
});

test('PATCH /tasks/:id/assign - reassign allowed', async () => {
  const task = taskService.create({ title: 'Assign Me' });

  await request(app)
    .patch(`/tasks/${task.id}/assign`)
    .send({ assignee: 'John' });

  const res = await request(app)
    .patch(`/tasks/${task.id}/assign`)
    .send({ assignee: 'Alice' });

  expect(res.body.assignee).toBe('Alice');
});

});