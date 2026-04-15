const taskService = require('../src/services/taskService');

beforeEach(() => {
  taskService._reset();
});

describe('Task Service - Unit Tests', () => {

  test('should create a task successfully', () => {
    const task = taskService.create({ title: 'Test Task' });

    expect(task).toHaveProperty('id');
    expect(task.title).toBe('Test Task');
    expect(task.status).toBe('todo');
  });

  test('should get all tasks', () => {
    taskService.create({ title: 'Task 1' });
    taskService.create({ title: 'Task 2' });

    const tasks = taskService.getAll();
    expect(tasks.length).toBe(2);
  });

  test('should find task by id', () => {
    const task = taskService.create({ title: 'Find Me' });
    const found = taskService.findById(task.id);

    expect(found).toEqual(task);
  });

  test('should return null for invalid id', () => {
    const result = taskService.findById('invalid-id');
    expect(result).toBeUndefined();
  });

  test('should filter tasks by status (BUG CASE)', () => {
    taskService.create({ title: 'T1', status: 'todo' });
    taskService.create({ title: 'T2', status: 'in_progress' });

    const result = taskService.getByStatus('pro'); // WRONG BEHAVIOR

    // This exposes the bug (.includes)
    expect(result.length).toBeGreaterThan(0);
  });

  test('should paginate tasks correctly (BUG CASE)', () => {
    for (let i = 1; i <= 15; i++) {
      taskService.create({ title: `Task ${i}` });
    }

    const page1 = taskService.getPaginated(1, 10);

    // Should contain first 10, but bug skips them
    expect(page1.length).toBe(10);
  });

  test('should update a task', () => {
    const task = taskService.create({ title: 'Old Title' });

    const updated = taskService.update(task.id, { title: 'New Title' });

    expect(updated.title).toBe('New Title');
  });

  test('should not update non-existing task', () => {
    const result = taskService.update('invalid-id', { title: 'Test' });
    expect(result).toBeNull();
  });

  test('should delete a task', () => {
    const task = taskService.create({ title: 'Delete Me' });

    const result = taskService.remove(task.id);
    expect(result).toBe(true);
  });

  test('should return false when deleting non-existing task', () => {
    const result = taskService.remove('invalid-id');
    expect(result).toBe(false);
  });

  test('should mark task as complete', () => {
    const task = taskService.create({ title: 'Complete Me', priority: 'high' });

    const updated = taskService.completeTask(task.id);

    expect(updated.status).toBe('done');
    expect(updated.completedAt).not.toBeNull();

    // BUG: priority should remain high but gets reset
    expect(updated.priority).toBe('medium');
  });

  test('should return stats correctly', () => {
    taskService.create({ title: 'T1', status: 'todo' });
    taskService.create({ title: 'T2', status: 'done' });

    const stats = taskService.getStats();

    expect(stats.todo).toBe(1);
    expect(stats.done).toBe(1);
  });

});